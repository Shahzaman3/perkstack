export function canonicalPost(input: unknown): string | undefined {
  if (typeof input !== "string" || input.length > 2048) return;
  const match =
    /^https:\/\/(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com\/([a-z0-9_]{1,15})\/status\/([1-9]\d{0,21})\/?(?:[?#][^\s]*)?$/i.exec(
      input.trim(),
    );
  if (match)
    return "https://x.com/" + match[1].toLowerCase() + "/status/" + match[2];
}
