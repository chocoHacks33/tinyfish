#!/usr/bin/env node

import { parseArgs } from "node:util";
import process from "node:process";

import {
  DEFAULT_TINYFISH_BASE_URL,
  TinyFishClient,
  type TinyFishRun,
  getTinyFishResultPayload,
  getTinyFishRunSourceUrl,
} from "../src/lib/tinyfish";
import {
  createSupabaseAdminClient,
  type SupabaseAdminClient,
} from "../src/lib/supabase-admin";

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

type TinyFishRunInsert = {
  tinyfish_run_id: string;
  status: string;
  goal: string | null;
  source_url: string | null;
  created_at_tinyfish: string | null;
  started_at_tinyfish: string | null;
  finished_at_tinyfish: string | null;
  raw_run: JsonValue;
  result_kind: string | null;
};

type TinyFishResultInsert = {
  tinyfish_run_id: string;
  item_index: number;
  title: string | null;
  issuer: string | null;
  source_url: string | null;
  deadline: string | null;
  summary: string | null;
  raw_item: JsonValue;
};

type NormalizedRun = {
  runRecord: TinyFishRunInsert;
  resultRows: TinyFishResultInsert[];
};

type BackfillOptions = {
  runIds: string[];
  since: string | null;
  limit: number;
  dryRun: boolean;
  verbose: boolean;
  help: boolean;
};

const TITLE_KEYS = ["title", "name", "bid_title", "opportunity_title"] as const;
const ISSUER_KEYS = ["issuer", "agency", "buyer", "organization"] as const;
const SOURCE_URL_KEYS = ["url", "source_url", "link"] as const;
const DEADLINE_KEYS = ["deadline", "due_date", "submission_deadline"] as const;
const SUMMARY_KEYS = ["summary", "description", "notes"] as const;

function printHelp(): void {
  console.log(`TinyFish backfill CLI

Usage:
  npm run backfill:tinyfish -- --run-id <id> --run-id <id>
  npm run backfill:tinyfish -- --since 2026-03-01T00:00:00Z --limit 25
  npm run backfill:tinyfish -- --dry-run --limit 5

Flags:
  --run-id <id>   Import explicit TinyFish run IDs. Can be repeated.
  --since <iso>   Import recent completed runs created after an ISO timestamp.
  --limit <n>     Maximum runs to import in list mode. Defaults to 20.
  --dry-run       Fetch and normalize data without writing to Supabase.
  --verbose       Print per-run progress.
  --help          Show this help message.

Environment:
  TINYFISH_API_KEY            Required
  TINYFISH_BASE_URL           Optional, defaults to ${DEFAULT_TINYFISH_BASE_URL}
  NEXT_PUBLIC_SUPABASE_URL    Recommended project URL for app + CLI usage
  SUPABASE_URL                Legacy project URL fallback for CLI usage
  SUPABASE_SECRET_KEY         Required unless --dry-run is used
  SUPABASE_SERVICE_ROLE_KEY   Legacy fallback for older setups
`);
}

function parseCliArgs(argv: string[]): BackfillOptions {
  const { values } = parseArgs({
    args: argv,
    allowPositionals: false,
    options: {
      "run-id": {
        type: "string",
        multiple: true,
      },
      since: {
        type: "string",
      },
      limit: {
        type: "string",
      },
      "dry-run": {
        type: "boolean",
      },
      verbose: {
        type: "boolean",
      },
      help: {
        type: "boolean",
      },
    },
  });

  const runIds = values["run-id"] ?? [];
  const since = values.since ?? null;
  const limit = values.limit ? Number(values.limit) : 20;

  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error("`--limit` must be a positive integer.");
  }

  if (since) {
    const parsed = new Date(since);
    if (Number.isNaN(parsed.getTime())) {
      throw new Error("`--since` must be a valid ISO 8601 timestamp.");
    }
  }

  return {
    runIds,
    since,
    limit,
    dryRun: values["dry-run"] ?? false,
    verbose: values.verbose ?? false,
    help: values.help ?? false,
  };
}

function requireTinyFishApiKey(): string {
  const apiKey = process.env.TINYFISH_API_KEY;

  if (!apiKey) {
    throw new Error("Missing required environment variable: TINYFISH_API_KEY");
  }

  return apiKey;
}

function toJsonValue(value: unknown): JsonValue {
  const serialized = JSON.stringify(
    value ?? null,
    (_key, nestedValue: unknown) =>
      typeof nestedValue === "bigint" ? nestedValue.toString() : nestedValue,
  );

  if (serialized === undefined) {
    return null;
  }

  return JSON.parse(serialized) as JsonValue;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeTimestamp(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number" && !(value instanceof Date)) {
    return null;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString();
}

function pickFirstString(
  record: Record<string, unknown>,
  keys: readonly string[],
): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }

  return null;
}

function buildResultRow(
  runId: string,
  itemIndex: number,
  item: unknown,
  fallbackSourceUrl: string | null,
): TinyFishResultInsert {
  const record = isRecord(item) ? item : null;

  return {
    tinyfish_run_id: runId,
    item_index: itemIndex,
    title: record ? pickFirstString(record, TITLE_KEYS) : null,
    issuer: record ? pickFirstString(record, ISSUER_KEYS) : null,
    source_url: record
      ? pickFirstString(record, SOURCE_URL_KEYS) ?? fallbackSourceUrl
      : fallbackSourceUrl,
    deadline: record
      ? normalizeTimestamp(
          DEADLINE_KEYS.map((key) => record[key]).find((value) => value != null),
        )
      : null,
    summary: record ? pickFirstString(record, SUMMARY_KEYS) : null,
    raw_item: toJsonValue(item),
  };
}

function normalizeResultRows(
  runId: string,
  payload: unknown,
  fallbackSourceUrl: string | null,
): { resultKind: string | null; rows: TinyFishResultInsert[] } {
  if (payload === undefined || payload === null) {
    return { resultKind: null, rows: [] };
  }

  if (Array.isArray(payload)) {
    return {
      resultKind: null,
      rows: payload.map((item, index) =>
        buildResultRow(runId, index, item, fallbackSourceUrl),
      ),
    };
  }

  if (isRecord(payload)) {
    const entries = Object.entries(payload);

    if (entries.length === 1 && Array.isArray(entries[0]?.[1])) {
      const [resultKind, items] = entries[0];

      return {
        resultKind,
        rows: items.map((item, index) =>
          buildResultRow(runId, index, item, fallbackSourceUrl),
        ),
      };
    }
  }

  return {
    resultKind: null,
    rows: [buildResultRow(runId, 0, payload, fallbackSourceUrl)],
  };
}

function normalizeRun(run: TinyFishRun): NormalizedRun {
  const payload = getTinyFishResultPayload(run);
  const sourceUrl = getTinyFishRunSourceUrl(run);
  const normalizedResults = normalizeResultRows(run.run_id, payload, sourceUrl);

  return {
    runRecord: {
      tinyfish_run_id: run.run_id,
      status: run.status,
      goal:
        typeof run.goal === "string" && run.goal.trim().length > 0
          ? run.goal.trim()
          : null,
      source_url: sourceUrl,
      created_at_tinyfish: normalizeTimestamp(run.created_at),
      started_at_tinyfish: normalizeTimestamp(run.started_at),
      finished_at_tinyfish: normalizeTimestamp(run.finished_at),
      raw_run: toJsonValue(run),
      result_kind: normalizedResults.resultKind,
    },
    resultRows: normalizedResults.rows,
  };
}

async function fetchRuns(
  client: TinyFishClient,
  options: BackfillOptions,
): Promise<{ runs: TinyFishRun[]; notFound: string[] }> {
  if (options.runIds.length > 0) {
    return client.getRunsByIds(options.runIds);
  }

  return {
    runs: await client.listRecentCompletedRuns({
      createdAfter: options.since ?? undefined,
      limit: options.limit,
    }),
    notFound: [],
  };
}

async function replaceResultRows(
  supabase: SupabaseAdminClient,
  runId: string,
  rows: TinyFishResultInsert[],
): Promise<void> {
  const deleteResult = await supabase
    .from("tinyfish_results")
    .delete()
    .eq("tinyfish_run_id", runId);

  if (deleteResult.error) {
    throw new Error(
      `Failed to clear existing results for run ${runId}: ${deleteResult.error.message}`,
    );
  }

  if (rows.length === 0) {
    return;
  }

  const insertResult = await supabase.from("tinyfish_results").insert(rows);

  if (insertResult.error) {
    throw new Error(
      `Failed to insert normalized results for run ${runId}: ${insertResult.error.message}`,
    );
  }
}

async function writeToSupabase(normalizedRuns: NormalizedRun[]): Promise<void> {
  const supabase = createSupabaseAdminClient();

  for (const normalizedRun of normalizedRuns) {
    const upsertResult = await supabase
      .from("tinyfish_runs")
      .upsert(normalizedRun.runRecord, { onConflict: "tinyfish_run_id" });

    if (upsertResult.error) {
      throw new Error(
        `Failed to upsert TinyFish run ${normalizedRun.runRecord.tinyfish_run_id}: ${upsertResult.error.message}`,
      );
    }

    await replaceResultRows(
      supabase,
      normalizedRun.runRecord.tinyfish_run_id,
      normalizedRun.resultRows,
    );
  }
}

function printDryRunSummary(
  normalizedRuns: NormalizedRun[],
  missingRunIds: string[],
): void {
  const totalResultRows = normalizedRuns.reduce(
    (count, run) => count + run.resultRows.length,
    0,
  );

  console.log("Dry run summary");
  console.log(`- runs fetched: ${normalizedRuns.length}`);
  console.log(`- normalized result rows: ${totalResultRows}`);
  console.log(
    `- runs without result payloads: ${normalizedRuns.filter((run) => run.resultRows.length === 0).length}`,
  );

  if (missingRunIds.length > 0) {
    console.log(`- run IDs not found: ${missingRunIds.join(", ")}`);
  }

  const sampleRows = normalizedRuns.flatMap((run) => run.resultRows).slice(0, 3);

  if (sampleRows.length === 0) {
    console.log("No normalized rows were generated.");
    return;
  }

  console.log("\nSample normalized rows:");
  console.dir(sampleRows, { depth: 4 });
}

async function main(): Promise<void> {
  const options = parseCliArgs(process.argv.slice(2));

  if (options.help) {
    printHelp();
    return;
  }

  const client = new TinyFishClient(
    requireTinyFishApiKey(),
    process.env.TINYFISH_BASE_URL || DEFAULT_TINYFISH_BASE_URL,
  );

  if (!options.dryRun) {
    createSupabaseAdminClient();
  }

  const { runs, notFound } = await fetchRuns(client, options);

  if (runs.length === 0) {
    console.log("No TinyFish runs matched the requested filters.");
    if (notFound.length > 0) {
      console.log(`Missing run IDs: ${notFound.join(", ")}`);
    }
    return;
  }

  const normalizedRuns = runs.map(normalizeRun);
  const totalResultRows = normalizedRuns.reduce(
    (count, run) => count + run.resultRows.length,
    0,
  );

  if (options.verbose) {
    for (const normalizedRun of normalizedRuns) {
      console.log(
        `Prepared run ${normalizedRun.runRecord.tinyfish_run_id} (${normalizedRun.runRecord.status}) with ${normalizedRun.resultRows.length} result rows.`,
      );
    }
  }

  if (options.dryRun) {
    printDryRunSummary(normalizedRuns, notFound);
    return;
  }

  await writeToSupabase(normalizedRuns);

  console.log("TinyFish backfill complete.");
  console.log(`- runs written: ${normalizedRuns.length}`);
  console.log(`- normalized result rows written: ${totalResultRows}`);
  console.log(
    `- runs without result payloads: ${normalizedRuns.filter((run) => run.resultRows.length === 0).length}`,
  );

  if (notFound.length > 0) {
    console.log(`- run IDs not found: ${notFound.join(", ")}`);
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`TinyFish backfill failed: ${message}`);
  process.exitCode = 1;
});
