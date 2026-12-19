import { revalidatePath } from "next/cache";
import { connect } from "@/lib/db";
import { adminGuard, fail, parseBody } from "@/lib/http";
import { productSchema } from "@/lib/validation";
import { ProductModel } from "@/models";

type Ctx = { params: Promise<{ slug: string }> };

/** Update price, description, inventory or images. Send only the fields that change. */
export async function PATCH(req: Request, { params }: Ctx) {
  const denied = adminGuard(req);
  if (denied) return denied;
  const { data, error } = await parseBody(req, productSchema.partial().omit({ slug: true }));
  if (error) return error;
  await connect();
  const doc = await ProductModel.findOneAndUpdate({ slug: (await params).slug }, { $set: data }, { returnDocument: "after" }).lean();
  if (!doc) return fail(404, "Product not found.");
  revalidatePath("/", "layout");
  return Response.json(doc);
}

export async function DELETE(req: Request, { params }: Ctx) {
  const denied = adminGuard(req);
  if (denied) return denied;
  await connect();
  const r = await ProductModel.deleteOne({ slug: (await params).slug });
  if (!r.deletedCount) return fail(404, "Product not found.");
  revalidatePath("/", "layout");
  return new Response(null, { status: 204 });
}
