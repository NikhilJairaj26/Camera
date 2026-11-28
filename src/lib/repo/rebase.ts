// No imports: shared by the mock repo, the db seed script and tests.
const DATE_KEY = /(At|^at|^from|^to)$/;

/** Shift every seed timestamp by `shift` ms so the seed anchor lands on "now" and the demo never goes stale. */
export function rebase<V>(value: V, shift: number): V {
  if (Array.isArray(value)) return value.map((v) => rebase(v, shift)) as V;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] =
        typeof v === "string" && DATE_KEY.test(k) && !Number.isNaN(Date.parse(v))
          ? new Date(Date.parse(v) + shift).toISOString()
          : rebase(v, shift);
    }
    return out as V;
  }
  return value;
}
