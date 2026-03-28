const DEFAULT_TINYFISH_BASE_URL = "https://agent.tinyfish.ai/v1";

type TinyFishApiError = {
  message?: string;
  category?: string;
  code?: string;
  retry_after?: number;
  help_url?: string;
  help_message?: string;
  [key: string]: unknown;
};

export type TinyFishRun = {
  run_id: string;
  status: string;
  goal?: string | null;
  created_at?: string | null;
  started_at?: string | null;
  finished_at?: string | null;
  result?: unknown;
  resultJson?: unknown;
  error?: TinyFishApiError | null;
  [key: string]: unknown;
};

type TinyFishPagination = {
  total?: number;
  next_cursor?: string | null;
  has_more?: boolean;
};

type TinyFishListRunsResponse = {
  data: TinyFishRun[];
  pagination: TinyFishPagination;
};

type TinyFishBatchRunsResponse = {
  data: TinyFishRun[];
  not_found?: string[] | null;
};

type TinyFishAsyncRunResponse = {
  run_id: string | null;
  error?: TinyFishApiError | null;
};

type TinyFishListRunsOptions = {
  status?: string;
  goal?: string;
  createdAfter?: string;
  createdBefore?: string;
  sortDirection?: "asc" | "desc";
  cursor?: string;
  limit?: number;
};

function withTrailingSlash(value: string): string {
  return value.endsWith("/") ? value : `${value}/`;
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks;
}

async function parseResponse(response: Response): Promise<unknown> {
  const rawText = await response.text();

  if (!rawText) {
    return null;
  }

  try {
    return JSON.parse(rawText) as unknown;
  } catch {
    return rawText;
  }
}

function buildErrorMessage(
  response: Response,
  payload: unknown,
  fallback: string,
): string {
  if (payload && typeof payload === "object" && "error" in payload) {
    const error = payload.error;
    if (error && typeof error === "object" && "message" in error) {
      const message = error.message;
      if (typeof message === "string" && message.length > 0) {
        return `${fallback} (${response.status}): ${message}`;
      }
    }
  }

  if (typeof payload === "string" && payload.length > 0) {
    return `${fallback} (${response.status}): ${payload}`;
  }

  return `${fallback} (${response.status})`;
}

export class TinyFishClient {
  private readonly baseUrl: string;

  constructor(
    private readonly apiKey: string,
    baseUrl = DEFAULT_TINYFISH_BASE_URL,
  ) {
    this.baseUrl = withTrailingSlash(baseUrl);
  }

  async getRunsByIds(
    runIds: string[],
  ): Promise<{ runs: TinyFishRun[]; notFound: string[] }> {
    const runs: TinyFishRun[] = [];
    const notFound: string[] = [];

    for (const runIdChunk of chunk(runIds, 100)) {
      const payload = await this.request<TinyFishBatchRunsResponse>("runs/batch", {
        method: "POST",
        body: JSON.stringify({ run_ids: runIdChunk }),
      });

      runs.push(...payload.data);
      notFound.push(...(payload.not_found ?? []));
    }

    return { runs, notFound };
  }

  async listRuns(options: TinyFishListRunsOptions): Promise<TinyFishListRunsResponse> {
    const url = new URL("runs", this.baseUrl);

    if (options.status) {
      url.searchParams.set("status", options.status);
    }

    if (options.goal) {
      url.searchParams.set("goal", options.goal);
    }

    if (options.createdAfter) {
      url.searchParams.set("created_after", options.createdAfter);
    }

    if (options.createdBefore) {
      url.searchParams.set("created_before", options.createdBefore);
    }

    if (options.sortDirection) {
      url.searchParams.set("sort_direction", options.sortDirection);
    }

    if (options.cursor) {
      url.searchParams.set("cursor", options.cursor);
    }

    if (typeof options.limit === "number") {
      url.searchParams.set("limit", String(options.limit));
    }

    return this.request<TinyFishListRunsResponse>(url);
  }

  async listRecentCompletedRuns(options: {
    createdAfter?: string;
    limit: number;
  }): Promise<TinyFishRun[]> {
    const runs: TinyFishRun[] = [];
    let cursor: string | undefined;

    while (runs.length < options.limit) {
      const remaining = options.limit - runs.length;
      const response = await this.listRuns({
        status: "COMPLETED",
        createdAfter: options.createdAfter,
        cursor,
        limit: Math.min(remaining, 100),
      });

      runs.push(...response.data);

      if (!response.pagination.has_more || !response.pagination.next_cursor) {
        break;
      }

      cursor = response.pagination.next_cursor;
    }

    return runs.slice(0, options.limit);
  }

  async startAutomationAsync(input: {
    url: string;
    goal: string;
    browserProfile?: "lite" | "stealth";
  }): Promise<{ runId: string }> {
    const payload = await this.request<TinyFishAsyncRunResponse>(
      "automation/run-async",
      {
        method: "POST",
        body: JSON.stringify({
          url: input.url,
          goal: input.goal,
          browser_profile: input.browserProfile ?? "stealth",
        }),
      },
    );

    if (!payload.run_id) {
      const errorMessage =
        payload.error?.message ?? "TinyFish did not return a run ID.";
      throw new Error(errorMessage);
    }

    return { runId: payload.run_id };
  }

  private async request<T>(
    pathOrUrl: string | URL,
    init?: RequestInit,
  ): Promise<T> {
    const url =
      pathOrUrl instanceof URL
        ? pathOrUrl
        : new URL(pathOrUrl.replace(/^\//, ""), this.baseUrl);

    const response = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": this.apiKey,
        ...(init?.headers ?? {}),
      },
    });

    const payload = await parseResponse(response);

    if (!response.ok) {
      throw new Error(
        buildErrorMessage(response, payload, "TinyFish request failed"),
      );
    }

    return payload as T;
  }
}

export function getTinyFishResultPayload(run: TinyFishRun): unknown {
  if ("resultJson" in run && run.resultJson !== undefined && run.resultJson !== null) {
    return run.resultJson;
  }

  return run.result;
}

export function getTinyFishRunSourceUrl(run: TinyFishRun): string | null {
  const candidateKeys = ["source_url", "url", "target_url", "page_url"];

  for (const key of candidateKeys) {
    const value = run[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }

  return null;
}

export { DEFAULT_TINYFISH_BASE_URL };
