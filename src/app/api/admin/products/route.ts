import { revalidatePath } from "next/cache";
import { connect } from "@/lib/db";
import { adminGuard, fail, parseBody } from "@/lib/http";
import { productSchema } from "@/lib/validation";
import { ProductModel } from "@/models";

/** Add a hoodie. */
export async function POST(req: Request) {
  const denied = adminGuard(req);
  if (denied) return denied;
  const { data, error } = await parseBody(req, productSchema);
  if (error) return error;
  await connect();
  if (await ProductModel.exists({ slug: data.slug })) return fail(409, "A product with this slug already exists.");
  await ProductModel.create(data);
  revalidatePath("/", "layout");
  return Response.json(data, { status: 201 });
}
