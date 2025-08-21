import { NextRequest, NextResponse } from 'next/server';
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';

// utils/getFilePath.ts
// function extractImageURL(fullURL: string) {
//   // Use URLSearchParams to parse the query parameters
//   const url = new URL(fullURL);
  
//   // The desired part is the path, which we can access directly from the URL object
//   // url.origin gives "https://hel1.your-objectstorage.com"
//   // url.pathname gives "/openchurch-01/avatars/b26f7c19-d958-4d12-b675-c19c76391c7f_thumb.webp"
//   const imageURL = url.origin + url.pathname;
  
//   return imageURL;
// }

export function extractKeyFromURL(fullURL: string) {
  const url = new URL(fullURL);
  // /openchurch-01/avatars/xxx_thumb.webp → avatars/xxx_thumb.webp
  return url.pathname.replace(/^\/openchurch-01\//, '');
}

const s3Client = new S3Client({
  region: process.env.HETZNER_REGION || 'eu-central',
  endpoint: process.env.HETZNER_ENDPOINT,
  credentials: {
    accessKeyId: process.env.HETZNER_ACCESS_KEY_ID!,
    secretAccessKey: process.env.HETZNER_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true,
});

export async function DELETE(request: NextRequest) {
  try { 
    const { fileName } = await request.json();
    
    if (!fileName) {
      return NextResponse.json(
        { error: 'fileName parameter is required' },
        { status: 400 }
      );
    }

    const bucketName = process.env.HETZNER_BUCKET_NAME;
    if (!bucketName) {
      return NextResponse.json(
        { error: 'S3 bucket name not configured' },
        { status: 500 }
      );
    }
  
    const key = extractKeyFromURL(fileName);

    const deleteCommand = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    });
    await s3Client.send(deleteCommand);

    

    return NextResponse.json(
      { message: 'File deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting file from S3:', error);
    return NextResponse.json(
      { error: 'Failed to delete file' },
      { status: 500 }
    );
  }
}
