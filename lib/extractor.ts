import { chromium } from "playwright";

import { normalizeColor, sortPaletteByCount } from "@/lib/color";
import type { ExtractResponse } from "@/lib/types";

const COLOR_PROPERTIES = [
  "color",
  "backgroundColor",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor",
  "outlineColor",
  "fill",
  "stroke"
] as const;

const REQUEST_TIMEOUT_MS = 15000;

type RawExtraction = {
  url: string;
  values: string[];
};

function incrementCount(map: Map<string, number>, hex: string) {
  map.set(hex, (map.get(hex) ?? 0) + 1);
}

export async function extractPalette(targetUrl: string): Promise<ExtractResponse> {
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1200 }
    });

    await page.goto(targetUrl, {
      waitUntil: "networkidle",
      timeout: REQUEST_TIMEOUT_MS
    });

    const raw = await page.evaluate(
      (properties): RawExtraction => {
        const values: string[] = [];
        const elements = Array.from(document.querySelectorAll("*"));

        for (const element of elements) {
          const styles = window.getComputedStyle(element);

          for (const property of properties) {
            const value = styles[property as keyof CSSStyleDeclaration];

            if (typeof value === "string" && value.trim()) {
              values.push(value.trim());
            }
          }
        }

        return {
          url: window.location.href,
          values
        };
      },
      [...COLOR_PROPERTIES]
    );

    const counts = new Map<string, number>();

    for (const value of raw.values) {
      const normalized = normalizeColor(value);

      if (normalized) {
        incrementCount(counts, normalized);
      }
    }

    const colors = sortPaletteByCount(counts);

    return {
      url: raw.url,
      colors,
      totalColors: colors.length
    };
  } finally {
    await browser.close();
  }
}
