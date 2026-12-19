import { fail, parseBody } from "@/lib/http";
import { saveSubscriber } from "@/lib/records";
import { newsletterSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const { data, error } = await parseBody(req, newsletterSchema);
  if (error) return error;
  try {
    await saveSubscriber(data.email);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("newsletter", e);
    return fail(503, "We couldn't save your email. Try again in a minute.");
  }
}
