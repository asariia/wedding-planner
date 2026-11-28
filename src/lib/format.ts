export function formatRupiah(amount: number): string {
  if (amount < 0) {
    return `-Rp${Math.abs(amount).toLocaleString("id-ID")}`;
  }
  return `Rp${amount.toLocaleString("id-ID")}`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
