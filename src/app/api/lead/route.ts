/**
 * Passes a "get a call back" request on to wherever the team looks: any address that takes JSON by POST
 * (a Slack incoming webhook, Zapier, Make, a sheet). Set it as LEADS_WEBHOOK_URL. Without it the form
 * hands the visitor over to WhatsApp instead.
 */
export async function POST(request: Request) {
  const to = process.env.LEADS_WEBHOOK_URL;
  if (!to) return Response.json({ error: "not set up" }, { status: 503 });
  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const line = (v: unknown) => (typeof v === "string" ? v.replace(/[\s<>]+/g, " ").trim().slice(0, 120) : "");
  const reach = line(b?.reach), brand = line(b?.brand), version = b?.version === "a" || b?.version === "b" ? b.version : "";
  if (!reach) return Response.json({ error: "no way to reach you" }, { status: 400 });
  if (line(b?.site)) return Response.json({ ok: true }); // a robot: thank it and move on
  const text = `Content Factory, call back: ${reach}${brand ? ` (${brand})` : ""}${version ? `, from version ${version.toUpperCase()}` : ""}`;
  const sent = await fetch(to, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, reach, brand, version }), signal: AbortSignal.timeout(8000) }).then((r) => r.ok, () => false);
  return Response.json({ ok: sent }, { status: sent ? 200 : 502 });
}
