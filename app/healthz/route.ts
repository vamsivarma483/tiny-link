export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ ok: true, version: "1.0" });
}
