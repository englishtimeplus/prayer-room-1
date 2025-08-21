// app/api/storage/delete/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  S3Client,
  ListObjectsV2Command,
  DeleteObjectsCommand,
} from "@aws-sdk/client-s3";

const s3Client = new S3Client({
    region: process.env.HETZNER_REGION || 'eu-central',
    endpoint: process.env.HETZNER_ENDPOINT,
    credentials: {
      accessKeyId: process.env.HETZNER_ACCESS_KEY_ID!,
      secretAccessKey: process.env.HETZNER_SECRET_ACCESS_KEY!,
    },
    forcePathStyle: true,
});
  
export async function POST(req: NextRequest) {
  try {
    const { folder } = await req.json();

    if (!folder) {
      return NextResponse.json({ error: "folder is required" }, { status: 400 });
    }

    const bucket = process.env.HETZNER_BUCKET_NAME!;

    const prefix = folder.endsWith("/") ? folder : folder + "/";

    // 1. 폴더 내 오브젝트 목록 가져오기
    const listedObjects = await s3Client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix,
      })
    );

    if (!listedObjects.Contents || listedObjects.Contents.length === 0) {
      return NextResponse.json({ message: "No objects found in folder" });
    }

    // 2. 삭제할 ObjectIdentifier 배열 생성
    const objectsToDelete = listedObjects.Contents.map((obj) => ({
      Key: obj.Key!,
    }));

    // 3. DeleteObjectsCommand 실행
    await s3Client.send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: {
          Objects: objectsToDelete,
        },
      })
    );

    return NextResponse.json({
      message: `Deleted ${objectsToDelete.length} objects from ${folder}`,
    });
  } catch (error: any) {
    console.error("S3 folder delete error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
