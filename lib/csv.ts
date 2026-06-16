import { Parser } from "json2csv";

type CsvValue = string | number | boolean | null;

function normalizeValue(value: unknown): CsvValue {
  if (value === undefined || value === null) return null;
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  return JSON.stringify(value);
}

function flattenRecord(
  value: unknown,
  prefix = "",
  target: Record<string, CsvValue> = {},
): Record<string, CsvValue> {
  if (value === null || value === undefined) {
    if (prefix) target[prefix] = null;
    return target;
  }

  if (Array.isArray(value)) {
    if (prefix) target[prefix] = normalizeValue(value);
    return target;
  }

  if (typeof value !== "object") {
    if (prefix) target[prefix] = normalizeValue(value);
    return target;
  }

  for (const [key, nestedValue] of Object.entries(value as Record<string, unknown>)) {
    const nextPrefix = prefix ? `${prefix}.${key}` : key;

    if (
      nestedValue !== null &&
      typeof nestedValue === "object" &&
      !Array.isArray(nestedValue)
    ) {
      flattenRecord(nestedValue, nextPrefix, target);
    } else {
      target[nextPrefix] = normalizeValue(nestedValue);
    }
  }

  return target;
}

export function exportToCsv<T extends object>(data: T[]): string {
  if (!data || data.length === 0) return "";

  const flattened = data.map((row) => flattenRecord(row as Record<string, unknown>));
  const fields = Array.from(
    flattened.reduce((set, row) => {
      Object.keys(row).forEach((key) => set.add(key));
      return set;
    }, new Set<string>()),
  );

  try {
    const parser = new Parser({ fields });
    const csv = parser.parse(flattened);
    return csv;
  } catch (err) {
    console.error("Error generating CSV:", err);
    return "";
  }
}
