// src/app/api/uploads/presigned-batch/route.js
import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/authOptions";

export const runtime = "nodejs"; // ✅ REQUIRED FOR NEXT 16

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_SECRET_KEY,
  },
});

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?._id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { type, files } = await req.json();

  if (!files || files.length === 0) {
    return NextResponse.json({ message: "No files provided" }, { status: 400 });
  }

  const items = await Promise.all(
    files.map(async (f) => {
      const ext = f.filetype.split("/")[1] || "png";
      const key = `${type}/${session.user._id}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${ext}`;

      const command = new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
        ContentType: f.filetype,
      });

      const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 180 });
      const fileUrl = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

      return { uploadUrl, fileUrl };
    })
  );

  return NextResponse.json({ items });
}
