import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { post } from "@/db/schema"
import { auth } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { postId, content, backgroundType, backgroundColor, images } = await request.json()

    if (!postId || !content) {
      return NextResponse.json(
        { success: false, error: "Post ID and content are required" },
        { status: 400 }
      )
    } 

    // Get current session
    const session = await auth.api.getSession({
      headers: request.headers
    })

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Check if the post exists and belongs to the user
    const existingPost = await db
      .select()
      .from(post)
      .where(eq(post.id, postId))
      .limit(1)

    if (existingPost.length === 0) {
      return NextResponse.json(
        { success: false, error: "Post not found" },
        { status: 404 }
      )
    }

    if (existingPost[0].userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Not authorized to edit this post" },
        { status: 403 }
      )
    }

    // Validate images if provided
    let validatedImages: string[] | undefined = undefined
    if (Array.isArray(images)) {
      // Allow max 7 images, strings only
      validatedImages = images
        .filter((img) => typeof img === "string" && img.length > 0)
        .slice(0, 7)
    }

    // Build update payload without undefined fields
    const updateData: {
      content: string
      backgroundType: string
      backgroundColor: string
      updatedAt: Date
      images?: string[]
    } = {
      content,
      backgroundType,
      backgroundColor,
      updatedAt: new Date(),
    }

    if (validatedImages !== undefined) {
      updateData.images = validatedImages
    }

    // Update the post
    await db
      .update(post)
      .set(updateData)
      .where(eq(post.id, postId))

    return NextResponse.json({
      success: true,
      message: "Post updated successfully"
    })

  } catch (error) {
    console.error("Error updating post:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
