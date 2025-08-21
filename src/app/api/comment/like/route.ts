import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { comment, commentLike } from "@/db/schema"
import { eq, and, sql } from "drizzle-orm"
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

    const { commentId } = await request.json()

    if (!commentId) {
      return NextResponse.json(
        { success: false, error: "Comment ID is required" },
        { status: 400 }
      )
    }

    // Check if user has already liked this comment
    const existingLike = await db
      .select()
      .from(commentLike)
      .where(
        and(
          eq(commentLike.userId, session.user.id),
          eq(commentLike.commentId, commentId)
        )
      )
      .limit(1)

    let liked = false

    if (existingLike.length > 0) {
      // Unlike: remove the like
      await db
        .delete(commentLike)
        .where(
          and(
            eq(commentLike.userId, session.user.id),
            eq(commentLike.commentId, commentId)
          )
        )

      // Decrease likes count
      await db
        .update(comment)
        .set({
          likesCount: sql`${comment.likesCount} - 1`
        })
        .where(eq(comment.id, commentId))

      liked = false
    } else {
      // Like: add the like
      await db.insert(commentLike).values({
        id: nanoid(),
        userId: session.user.id,
        commentId,
      })

      // Increase likes count
      await db
        .update(comment)
        .set({
          likesCount: sql`${comment.likesCount} + 1`
        })
        .where(eq(comment.id, commentId))

      liked = true
    }

    return NextResponse.json({
      success: true,
      liked
    })

  } catch (error) {
    console.error("Error toggling comment like:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
