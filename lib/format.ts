export function formatUgx(value: number) {
  return `UGX ${Number(value).toLocaleString("en-UG", { maximumFractionDigits: 0 })}`;
}

export function statusLabel(status: string) {
  return status.replaceAll("_", " ");
}
