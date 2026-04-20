import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUserFromToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cloudinary } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getUserFromToken(token);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) return NextResponse.json({ error: "Файл не передан" }, { status: 400 });
  if (!file.type.startsWith("image/"))
    return NextResponse.json({ error: "Допустимы только изображения" }, { status: 400 });
  if (file.size > 5 * 1024 * 1024)
    return NextResponse.json({ error: "Максимальный размер файла — 5 МБ" }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());

  const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "belgosstrakh/avatars",
          public_id: `user_${user.id}`,
          overwrite: true,
          transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face" }],
        },
        (error, res) => {
          if (error || !res) reject(error ?? new Error("Upload failed"));
          else resolve(res);
        },
      )
      .end(buffer);
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { avatarUrl: result.secure_url },
  });

  return NextResponse.json({ avatarUrl: result.secure_url });
}
