const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatRupees(rupees: number) {
  return `₹${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: Number.isInteger(rupees) ? 0 : 2,
    minimumFractionDigits: Number.isInteger(rupees) ? 0 : 2,
  }).format(rupees)}`;
}

export function formatPaise(paise: number) {
  return formatRupees(paise / 100);
}

export function formatIstDate(istDate: string) {
  const [year, month, day] = istDate.split("-");
  const monthName = MONTHS[Number(month) - 1] ?? "";
  return `${Number(day)} ${monthName} ${year}`;
}

export function formatCode(code: string) {
  return `${code.slice(0, 3)} ${code.slice(3)}`;
}

export function formatCups(cups: number) {
  return Number.isInteger(cups) ? String(cups) : cups.toFixed(1);
}

export function formatMobile(local: string) {
  return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
}

export function initials(name: string | undefined) {
  if (!name) return "CP";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "CP";
}
