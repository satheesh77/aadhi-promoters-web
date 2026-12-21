export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatArea(areaSqFt: number): string {
  return `${new Intl.NumberFormat("en-IN").format(areaSqFt)} sq ft`;
}

export function isPlotOrLandCategory(category: string): boolean {
  const normalized = category.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized.includes("farm house")) return false;
  return (
    normalized.includes("plot") ||
    normalized.includes("land") ||
    normalized.includes("commercial") ||
    normalized.includes("acre")
  );
}

export function isPlotOrLandProject(
  category: string,
  plotTypes?: string,
  totalAcres?: string
): boolean {
  return (
    isPlotOrLandCategory(category) ||
    Boolean(plotTypes && plotTypes.trim().length > 0) ||
    Boolean(totalAcres && totalAcres.trim().length > 0)
  );
}
