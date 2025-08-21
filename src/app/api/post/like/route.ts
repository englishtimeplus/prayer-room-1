import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { like, post } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }
    
    const user = session.user;

    const { postId } = await request.json();
    if (!postId) {
      return NextResponse.json(
        { success: false, error: "Post ID is required" },
        { status: 400 }
      );
    }

    const existingLike = await db
      .select()
      .from(like)
      .where(and(eq(like.userId, user.id), eq(like.postId, postId)))
      .limit(1);

    if (existingLike.length > 0) {
      await db
        .delete(like)
        .where(and(eq(like.userId, user.id), eq(like.postId, postId)));

      await db
        .update(post)
        .set({ likesCount: sql`${post.likesCount} - 1` })
        .where(eq(post.id, postId));

      return NextResponse.json({
        success: true,
        liked: false,
        message: "Post unliked successfully",
      });
    } else {
      await db.insert(like).values({
        id: nanoid(),
        userId: user.id,
        postId: postId,
      });

      await db
        .update(post)
        .set({ likesCount: sql`${post.likesCount} + 1` })
        .where(eq(post.id, postId));

      return NextResponse.json({
        success: true,
        liked: true,
        message: "Post liked successfully",
      });
    }
  } catch (error) {
    console.error("Error toggling like:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
