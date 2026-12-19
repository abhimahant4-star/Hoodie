import { z } from "zod";
import { connect } from "@/lib/db";
import { adminGuard, fail, parseBody } from "@/lib/http";
import { ORDER_STATUSES, OrderModel } from "@/models";

export async function PATCH(req: Request, { params }: { params: Promise<{ number: string }> }) {
  const denied = adminGuard(req);
  if (denied) return denied;
  const { data, error } = await parseBody(req, z.object({ status: z.enum(ORDER_STATUSES) }));
  if (error) return error;
  await connect();
  const doc = await OrderModel.findOneAndUpdate({ number: (await params).number }, { $set: data }, { returnDocument: "after" }).lean();
  return doc ? Response.json(doc) : fail(404, "Order not found.");
}
