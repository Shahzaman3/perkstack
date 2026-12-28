import previews from "./previews.json" with { type: "json" };
import { existsSync, readFileSync } from "node:fs";
const file = new URL("../lib/offers.json", import.meta.url);
const sample = "https://example.org/";
export default existsSync(file)
  ? JSON.parse(readFileSync(file, "utf8"))
  : previews.map((o) => ({
      ...o,
      url: sample,
      source: sample,
      terms: sample,
      steps: ["Test step one", "Test step two"],
    }));
