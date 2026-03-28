import { NextResponse } from "next/server";
import { buildDefaultDiscoveryRequest } from "@/lib/discovery";
import { DEFAULT_TINYFISH_BASE_URL, TinyFishClient } from "@/lib/tinyfish";

function getTinyFishClient() {
  const apiKey = process.env.TINYFISH_API_KEY;

  if (!apiKey) {
    throw new Error("Missing required environment variable: TINYFISH_API_KEY");
  }

  return new TinyFishClient(
    apiKey,
    process.env.TINYFISH_BASE_URL || DEFAULT_TINYFISH_BASE_URL,
  );
}

export async function POST() {
  try {
    const client = getTinyFishClient();
    const discoveryRequest = buildDefaultDiscoveryRequest();
    const run = await client.startAutomationAsync(discoveryRequest);

    return NextResponse.json(
      {
        goal: discoveryRequest.goal,
        runId: run.runId,
        sourceUrl: discoveryRequest.url,
        status: "PENDING",
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to start TinyFish discovery.";

    return NextResponse.json(
      { error: message },
      {
        headers: {
          "Cache-Control": "no-store",
        },
        status: 500,
      },
    );
  }
}
