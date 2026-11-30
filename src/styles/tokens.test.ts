import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(import.meta.dirname, "..");
const css = readFileSync(join(import.meta.dirname, "tokens.css"), "utf8");

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`No ${selector} block in tokens.css`);
  const end = css.indexOf("}", start);
  return css.slice(start + selector.length + 2, end).replace(/\/\*[\s\S]*?\*\//g, "");
}

function declarations(body: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const part of body.split(";")) {
    const colon = part.indexOf(":");
    if (colon < 0) continue;
    map.set(part.slice(0, colon).trim(), part.slice(colon + 1).trim());
  }
  return map;
}

const light = declarations(block(":root"));
const darkBlock = declarations(block(':root[data-theme="dark"]'));
const dark = new Map([...light, ...darkBlock]);

function luminance(hex: string): number {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) throw new Error(`Not a 6-digit hex color: ${hex}`);
  const channels = [0, 2, 4].map((i) => parseInt(match[1].slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(tokens: Map<string, string>, text: string, background: string): number {
  const a = luminance(tokens.get(text) ?? "");
  const b = luminance(tokens.get(background) ?? "");
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const TEXT_PAIRS: [text: string, background: string][] = [
  ...["--ink", "--muted"].flatMap((text) =>
    ["--paper", "--card", "--foam"].map((bg): [string, string] => [text, bg]),
  ),
  ["--sea", "--card"],
  ["--sea", "--foam"],
  ["--chip-ink", "--chip-bg"],
  ["--good", "--card"],
  ["--bad", "--card"],
  ["--on-primary", "--primary-bg"],
  ...[1, 2, 3, 4].map((n): [string, string] => ["--on-strong", `--traveller-${n}`]),
  ...["--pass-ink", "--pass-soft", "--pass-muted", "--signal"].flatMap((text) =>
    ["--pass-bg", "--pass-stub"].map((bg): [string, string] => [text, bg]),
  ),
];

describe("tokens", () => {
  // AC1: every color comes from a token in tokens.css
  it("dark theme only overrides tokens that exist in the light theme", () => {
    for (const name of darkBlock.keys()) {
      if (name === "color-scheme") continue;
      expect(name.startsWith("--"), name).toBe(true);
      expect(light.has(name), name).toBe(true);
    }
    expect(darkBlock.get("color-scheme")).toBe("dark");
  });

  it("no color literals outside tokens.css", () => {
    const files = readdirSync(SRC, { recursive: true, encoding: "utf8" }).filter(
      (file) =>
        /\.(css|tsx)$/.test(file) && !file.endsWith("tokens.css") && !file.includes(".test."),
    );
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const text = readFileSync(join(SRC, file), "utf8");
      expect(text, file).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    }
  });

  // AC2: text contrast is at least 4.5:1 in both themes
  it.each(TEXT_PAIRS)("%s on %s reads at 4.5:1 or more in both themes", (text, background) => {
    expect(contrast(light, text, background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark, text, background)).toBeGreaterThanOrEqual(4.5);
  });

  // AC3: the boarding pass stays navy in both themes
  it("keeps the boarding pass navy in the dark theme", () => {
    const overridden = [...darkBlock.keys()].filter((name) => name.startsWith("--pass-"));
    expect(overridden).toEqual(["--pass-edge"]);
    expect(dark.get("--pass-bg")).toBe(light.get("--pass-bg"));
    expect(dark.get("--pass-stub")).toBe(light.get("--pass-stub"));
  });
});
