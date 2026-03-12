const HEX_PATTERN = /^#([\da-f]{3}|[\da-f]{6})$/i;
const RGB_PATTERN =
  /^rgba?\(\s*([+-]?\d{1,3})\s*,\s*([+-]?\d{1,3})\s*,\s*([+-]?\d{1,3})(?:\s*,\s*([+-]?(?:\d+|\d*\.\d+)))?\s*\)$/i;

function clampChannel(value: number) {
  return Math.max(0, Math.min(255, value));
}

function channelToHex(value: number) {
  return clampChannel(value).toString(16).padStart(2, "0").toUpperCase();
}

function expandHex(hex: string) {
  const value = hex.replace("#", "").toUpperCase();

  if (value.length === 3) {
    return `#${value
      .split("")
      .map((channel) => `${channel}${channel}`)
      .join("")}`;
  }

  if (value.length === 6) {
    return `#${value}`;
  }

  return null;
}

export function normalizeColor(input: string | null | undefined) {
  if (!input) {
    return null;
  }

  const trimmed = input.trim();

  if (!trimmed || trimmed === "transparent" || trimmed === "inherit") {
    return null;
  }

  if (HEX_PATTERN.test(trimmed)) {
    return expandHex(trimmed);
  }

  const rgbMatch = trimmed.match(RGB_PATTERN);

  if (!rgbMatch) {
    return null;
  }

  const [, red, green, blue, alpha] = rgbMatch;
  const parsedAlpha = alpha === undefined ? 1 : Number.parseFloat(alpha);

  if (!Number.isFinite(parsedAlpha) || parsedAlpha <= 0) {
    return null;
  }

  const channels = [red, green, blue].map((channel) => Number.parseInt(channel, 10));

  if (channels.some((channel) => Number.isNaN(channel))) {
    return null;
  }

  return `#${channels.map(channelToHex).join("")}`;
}

export function sortPaletteByCount(colors: Map<string, number>) {
  return [...colors.entries()]
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .map(([hex, count]) => ({ hex, count }));
}
