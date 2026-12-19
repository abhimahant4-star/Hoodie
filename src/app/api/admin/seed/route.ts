import { revalidatePath } from "next/cache";
import { catalogue } from "@/lib/catalogue";
import { connect } from "@/lib/db";
import { adminGuard } from "@/lib/http";
import { ProductModel } from "@/models";

/** Copies the sample catalogue into MongoDB. Products that already exist are left alone. */
export async function POST(req: Request) {
  const denied = adminGuard(req);
  if (denied) return denied;
  await connect();
  const r = await ProductModel.bulkWrite(
    catalogue.map((p) => ({ updateOne: { filter: { slug: p.slug }, update: { $setOnInsert: p }, upsert: true } })),
  );
  revalidatePath("/", "layout");
  return Response.json({ added: r.upsertedCount });
}
