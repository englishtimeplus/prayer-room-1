import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { comment } from "@/db/schema"
import { nanoid } from "nanoid"

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    })
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { content, postId, parentId } = await request.json()

    if (!content?.trim()) {
      return NextResponse.json(
        { success: false, error: "Comment content is required" },
        { status: 400 }
      )
    }

    if (!postId) {
      return NextResponse.json(
        { success: false, error: "Post ID is required" },
        { status: 400 }
      )
    }

    const commentId = nanoid()

    await db.insert(comment).values({
      id: commentId,
      content: content.trim(),
      userId: session.user.id,
      postId,
      parentId: parentId || null,
    })

    return NextResponse.json({
      success: true,
      comment: {
        id: commentId,
        content: content.trim(),
        userId: session.user.id,
        postId,
        parentId: parentId || null,
      }
    })

  } catch (error) {
    console.error("Error creating comment:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
