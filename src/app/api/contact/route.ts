import { fail, parseBody } from "@/lib/http";
import { saveMessage } from "@/lib/records";
import { contactSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const { data, error } = await parseBody(req, contactSchema);
  if (error) return error;
  try {
    await saveMessage(data);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("contact", e);
    return fail(503, "We couldn't send your message. Try again in a minute.");
  }
}
