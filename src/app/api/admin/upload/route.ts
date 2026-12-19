import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { adminGuard, fail } from "@/lib/http";

const MAX_FILES = 72;
const MAX_BYTES = 12 * 1024 * 1024;

/**
 * Uploads product images or a 360° sequence.
 * multipart/form-data: folder ("hoodie-9" or "hoodie-9/black"), kind ("sequence" | "image"), files[].
 * Sequence files are sorted by filename and written as 01.webp, 02.webp and so on.
 *
 * Writes to public/, which suits a self-hosted server. On a serverless host, replace the
 * writeFile call with your object storage client and return the stored URLs.
 */
export async function POST(req: Request) {
  const denied = adminGuard(req, { db: false });
  if (denied) return denied;
  const form = await req.formData();
  const folder = String(form.get("folder") ?? "");
  const sequence = form.get("kind") === "sequence";
  const files = form.getAll("files").filter((f): f is File => f instanceof File);

  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(folder)) return fail(422, "Folder must look like hoodie-9 or hoodie-9/black.");
  if (!files.length || files.length > MAX_FILES) return fail(422, `Send between 1 and ${MAX_FILES} files.`);
  if (files.some((f) => f.size > MAX_BYTES)) return fail(413, "Each image must be under 12 MB.");

  files.sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  const out = path.join(process.cwd(), "public", "products", folder);
  try {
    // Decode everything before writing anything, so a bad file can't leave half a sequence behind.
    const images: { name: string; data: Buffer }[] = [];
    for (const [i, file] of files.entries()) {
      const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `image-${i + 1}`;
      images.push({
        name: sequence ? `${String(i + 1).padStart(2, "0")}.webp` : `${base}.webp`,
        data: await sharp(Buffer.from(await file.arrayBuffer())).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 84 }).toBuffer(),
      });
    }
    await mkdir(out, { recursive: true });
    await Promise.all(images.map((i) => writeFile(path.join(out, i.name), i.data)));
    return Response.json(
      { framesPath: `/products/${folder}`, frameCount: sequence ? images.length : undefined, files: images.map((i) => `/products/${folder}/${i.name}`) },
      { status: 201 },
    );
  } catch (e) {
    console.error("upload", e);
    return fail(422, "One of the files could not be read as an image.");
  }
}
