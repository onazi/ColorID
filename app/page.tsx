"use client";

import { useMemo, useState } from "react";

import type { ExtractResponse, PaletteColor } from "@/lib/types";

type SortMode = "most-used" | "light-dark";

function isValidHttpUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function hexToBrightness(hex: string) {
  const value = hex.replace("#", "");
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);

  return red * 0.299 + green * 0.587 + blue * 0.114;
}

function downloadPalette(data: ExtractResponse) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "chromapage-palette.json";
  link.click();
  URL.revokeObjectURL(url);
}

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<ExtractResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("most-used");

  const sortedColors = useMemo(() => {
    if (!result) {
      return [];
    }

    const colors = [...result.colors];

    if (sortMode === "light-dark") {
      return colors.sort((left, right) => hexToBrightness(right.hex) - hexToBrightness(left.hex));
    }

    return colors.sort((left, right) => right.count - left.count || left.hex.localeCompare(right.hex));
  }, [result, sortMode]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUrl = url.trim();

    if (!isValidHttpUrl(trimmedUrl)) {
      setError("Enter a valid URL starting with http:// or https://");
      setResult(null);
      return;
    }

    setLoading(true);
    setError(null);
    setCopiedHex(null);

    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url: trimmedUrl })
      });

      const payload = (await response.json()) as ExtractResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Scan failed.");
      }

      setResult(payload);
    } catch (requestError) {
      setResult(null);
      setError(requestError instanceof Error ? requestError.message : "Scan failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy(color: PaletteColor) {
    await navigator.clipboard.writeText(color.hex);
    setCopiedHex(color.hex);
    window.setTimeout(() => setCopiedHex((current) => (current === color.hex ? null : current)), 1200);
  }

  return (
    <main className="shell">
      <section className="hero">
        <p className="eyebrow">Colour extractor for designers</p>
        <h1>Chromapage</h1>
        <p className="lede">
          Paste a live URL, render the page, and pull out a clean palette with usage counts.
        </p>
      </section>

      <section className="panel">
        <form className="scanner" onSubmit={handleSubmit}>
          <label className="label" htmlFor="url">
            Website URL
          </label>
          <div className="scannerRow">
            <input
              id="url"
              name="url"
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              className="input"
            />
            <button className="primaryButton" type="submit" disabled={loading}>
              {loading ? "Scanning..." : "Scan colours"}
            </button>
          </div>
          <p className="hint">Scans one page and normalizes visible CSS colors into uppercase HEX.</p>
        </form>

        {error ? <p className="error">{error}</p> : null}

        {result ? (
          <div className="results">
            <div className="resultsHeader">
              <div>
                <p className="resultsLabel">Colours found on</p>
                <h2>{new URL(result.url).hostname}</h2>
                <p className="resultsMeta">
                  {result.totalColors} unique colours across {result.colors.reduce((sum, color) => sum + color.count, 0)} style hits
                </p>
              </div>

              <div className="resultsActions">
                <label className="sortControl">
                  <span>Sort</span>
                  <select
                    value={sortMode}
                    onChange={(event) => setSortMode(event.target.value as SortMode)}
                  >
                    <option value="most-used">Most used</option>
                    <option value="light-dark">Light to dark</option>
                  </select>
                </label>

                <button
                  type="button"
                  className="secondaryButton"
                  onClick={() => downloadPalette(result)}
                >
                  Download JSON
                </button>
              </div>
            </div>

            <div className="paletteGrid">
              {sortedColors.map((color) => (
                <button
                  key={color.hex}
                  type="button"
                  className="swatchCard"
                  onClick={() => handleCopy(color)}
                >
                  <span className="swatch" style={{ backgroundColor: color.hex }} />
                  <span className="swatchInfo">
                    <strong>{color.hex}</strong>
                    <span>{color.count} uses</span>
                    <span className="copyState">
                      {copiedHex === color.hex ? "Copied" : "Click to copy"}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
