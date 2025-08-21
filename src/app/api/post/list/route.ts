import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { post, user, like, comment } from "@/db/schema";
import { desc, eq, sql, and } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    const session = await auth.api.getSession({
      headers: req.headers,
    });
    const currentUser = session?.user;

    const posts = await db
      .select({
        id: post.id,
        content: post.content,
        images: post.images,
        backgroundType: post.backgroundType,
        backgroundColor: post.backgroundColor,
        replySetting: post.replySetting,
        createdAt: post.createdAt,
        likesCount: post.likesCount,
        repostCount: post.repostCount,
        isRepost: post.isRepost,
        originalPostId: post.originalPostId,
        commentsCount: sql<number>`(SELECT COUNT(*) FROM ${comment} WHERE ${comment.postId} = ${post.id})`,
        isLiked: currentUser ? 
          sql<boolean>`EXISTS(SELECT 1 FROM ${like} WHERE ${like.postId} = ${post.id} AND ${like.userId} = ${currentUser.id})` : 
          sql<boolean>`false`,
        user: {
          id: user.id,
          name: user.name,
          image: user.image,
        },
      })
      .from(post)
      .leftJoin(user, eq(post.userId, user.id))
      .orderBy(desc(post.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({ 
      success: true, 
      posts 
    });

  } catch (error) {
    console.error("Get posts error:", error);
    return NextResponse.json(
      { error: "Failed to get posts" }, 
      { status: 500 }
    );
  }
}
