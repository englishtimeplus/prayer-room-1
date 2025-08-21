import { NextRequest, NextResponse } from 'next/server'
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3'

function extractKeyFromURL(fullURL: string, bucketName: string) {
  const url = new URL(fullURL)
  const prefix = `/${bucketName}/`
  const pathname = url.pathname
  if (pathname.startsWith(prefix)) {
    return pathname.slice(prefix.length)
  }
  return pathname.replace(/^\//, '')
}

const s3Client = new S3Client({
  region: process.env.HETZNER_REGION || 'eu-central',
  endpoint: process.env.HETZNER_ENDPOINT,
  credentials: {
    accessKeyId: process.env.HETZNER_ACCESS_KEY_ID!,
    secretAccessKey: process.env.HETZNER_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true,
})

export async function OPTIONS() {
  return NextResponse.json({}, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}

export async function DELETE(request: NextRequest) {
  try {
    const { fileName } = await request.json()

    if (!fileName) {
      return NextResponse.json(
        { success: false, error: 'fileName parameter is required' },
        { status: 400 }
      )
    }

    const bucketName = process.env.HETZNER_BUCKET_NAME
    if (!bucketName) {
      return NextResponse.json(
        { success: false, error: 'S3 bucket name not configured' },
        { status: 500 }
      )
    }

    const key = extractKeyFromURL(fileName, bucketName)

    await s3Client.send(new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    }))

    return NextResponse.json({ success: true, message: 'File deleted successfully' }, {
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
    })
  } catch (error) {
    console.error('Error deleting file from S3:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete file' },
      { status: 500 }
    )
  }
}


