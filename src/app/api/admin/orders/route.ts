import { connect } from "@/lib/db";
import { adminGuard } from "@/lib/http";
import { OrderModel } from "@/models";

/** Latest 100 orders, newest first. */
export async function GET(req: Request) {
  const denied = adminGuard(req);
  if (denied) return denied;
  await connect();
  return Response.json(await OrderModel.find().sort({ createdAt: -1 }).limit(100).lean());
}
