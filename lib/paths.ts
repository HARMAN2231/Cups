export function safeInternalPath(value: string, fallback: string) {
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    return value;
  }
  return fallback;
}
