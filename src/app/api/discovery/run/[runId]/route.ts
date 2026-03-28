import { NextResponse } from "next/server";
import { toDiscoveryRunPayload } from "@/lib/discovery";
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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ runId: string }> },
) {
  try {
    const { runId } = await params;
    const client = getTinyFishClient();
    const result = await client.getRunsByIds([runId]);

    if (result.notFound.length > 0 || result.runs.length === 0) {
      return NextResponse.json(
        { error: "TinyFish discovery run not found." },
        {
          headers: {
            "Cache-Control": "no-store",
          },
          status: 404,
        },
      );
    }

    return NextResponse.json(toDiscoveryRunPayload(result.runs[0]), {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to fetch TinyFish run.";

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
