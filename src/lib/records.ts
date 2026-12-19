import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { MessageModel, OrderModel, ProductModel, SubscriberModel, type OrderDoc } from "@/models";
import { connect, hasDb } from "./db";

/**
 * Persistence for orders, messages and sign-ups. MongoDB when configured,
 * otherwise a JSON file in .data/ so every form works during local development.
 */
const dir = path.join(process.cwd(), ".data");
let queue: Promise<unknown> = Promise.resolve();

function append(file: string, record: object, dedupe?: (r: Record<string, unknown>) => boolean) {
  const job = queue.then(async () => {
    await mkdir(dir, { recursive: true });
    const target = path.join(dir, file);
    let list: Record<string, unknown>[] = [];
    try {
      list = JSON.parse(await readFile(target, "utf8"));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
    if (dedupe && list.some(dedupe)) return;
    list.push({ ...record, createdAt: new Date().toISOString() });
    await writeFile(target, JSON.stringify(list, null, 2));
  });
  queue = job.catch(() => undefined);
  return job;
}

export async function saveMessage(m: { name: string; email: string; phone: string; message: string }) {
  if (!hasDb) return append("messages.json", m);
  await connect();
  await MessageModel.create(m);
}

export async function saveSubscriber(email: string) {
  if (!hasDb) return append("subscribers.json", { email }, (r) => r.email === email);
  await connect();
  await SubscriberModel.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
}

/** Reserves stock line by line and puts it back if any line has sold out. Returns false when that happens. */
export async function saveOrder(order: OrderDoc): Promise<boolean> {
  if (!hasDb) {
    await append("orders.json", order);
    return true;
  }
  await connect();
  const move = (l: OrderDoc["lines"][number], dir: 1 | -1) =>
    ProductModel.updateOne(
      {
        slug: l.slug,
        colors: { $elemMatch: { slug: l.color, ...(dir === -1 && { [`stock.${l.size}`]: { $gte: l.qty } }) } },
      },
      { $inc: { [`colors.$.stock.${l.size}`]: dir * l.qty, sold: -dir * l.qty } },
    );
  const taken: OrderDoc["lines"] = [];
  const undo = () => Promise.all(taken.map((l) => move(l, 1)));
  try {
    for (const line of order.lines) {
      const r = await move(line, -1);
      if (r.modifiedCount === 0) {
        await undo();
        return false;
      }
      taken.push(line);
    }
    await OrderModel.create(order);
    return true;
  } catch (e) {
    await undo();
    throw e;
  }
}
