const rupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatRupees(amount: string | number | null | undefined) {
  const value = Number(amount ?? 0);
  return rupeeFormatter.format(Number.isFinite(value) ? value : 0);
}
