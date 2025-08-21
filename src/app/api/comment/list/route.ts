import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { comment, user, commentLike } from "@/db/schema"
import { eq, isNull, and, not } from "drizzle-orm"

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    })
    const { searchParams } = new URL(request.url)
    const postId = searchParams.get('postId')

    if (!postId) {
      return NextResponse.json(
        { success: false, error: "Post ID is required" },
        { status: 400 }
      )
    }

    // Fetch top-level comments (no parent)
    const topLevelComments = await db
      .select({
        id: comment.id,
        content: comment.content,
        userId: comment.userId,
        postId: comment.postId,
        parentId: comment.parentId,
        likesCount: comment.likesCount,
        createdAt: comment.createdAt,
        user: {
          id: user.id,
          name: user.name,
          image: user.image,
        },
      })
      .from(comment)
      .leftJoin(user, eq(comment.userId, user.id))
      .where(
        and(
          eq(comment.postId, postId),
          isNull(comment.parentId)
        )
      )
      .orderBy(comment.createdAt)

    // Fetch all replies
    const allReplies = await db
      .select({
        id: comment.id,
        content: comment.content,
        userId: comment.userId,
        postId: comment.postId,
        parentId: comment.parentId,
        likesCount: comment.likesCount,
        createdAt: comment.createdAt,
        user: {
          id: user.id,
          name: user.name,
          image: user.image,
        },
      })
      .from(comment)
      .leftJoin(user, eq(comment.userId, user.id))
      .where(
        and(
          eq(comment.postId, postId),
          not(isNull(comment.parentId))
        )
      )
      .orderBy(comment.createdAt)

    // Check if user has liked comments
    let userLikes: string[] = []
    if (session?.user?.id) {
      const likes = await db
        .select({ commentId: commentLike.commentId })
        .from(commentLike)
        .where(eq(commentLike.userId, session.user.id))
      
      userLikes = likes.map(like => like.commentId)
    }

    // Build nested structure
    const buildCommentTree = (comments: any[], parentId: string | null = null): any[] => {
      return comments
        .filter(comment => comment.parentId === parentId)
        .map(comment => ({
          ...comment,
          isLiked: userLikes.includes(comment.id),
          replies: buildCommentTree(allReplies, comment.id)
        }))
    }

    const commentsWithReplies = buildCommentTree([...topLevelComments, ...allReplies], null)

    return NextResponse.json({
      success: true,
      comments: commentsWithReplies
    })

  } catch (error) {
    console.error("Error fetching comments:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
