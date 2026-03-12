import { NextResponse } from "next/server";

import { extractPalette } from "@/lib/extractor";

function validateUrl(value: unknown) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  try {
    const parsed = new URL(value);

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { url?: string };
    const url = validateUrl(body.url);

    if (!url) {
      return NextResponse.json({ error: "Enter a valid website URL." }, { status: 400 });
    }

    const palette = await extractPalette(url);

    if (palette.totalColors === 0) {
      return NextResponse.json(
        { error: "No colours found on the provided page." },
        { status: 404 }
      );
    }

    return NextResponse.json(palette);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to extract colors from the provided URL";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
