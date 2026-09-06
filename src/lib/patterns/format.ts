/** Unix seconds (UTC) -> "yyyy-mm-dd", for the startDate/endDate fields. */
export function toISODate(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toISOString().slice(0, 10);
}
