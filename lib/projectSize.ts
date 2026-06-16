export function mapToProjectSize(
  contractValue: string,
): "small" | "medium" | "large" | "unknown" {
  if (!contractValue || contractValue.toLowerCase() === "n/a") return "unknown";

  // Extract all digits to form a number
  const numericString = contractValue.replace(/[^0-9.]/g, "");
  if (!numericString) return "unknown";

  const value = parseFloat(numericString);
  if (isNaN(value)) return "unknown";

  if (value < 100000) return "small";
  if (value <= 1000000) return "medium";
  return "large";
}
