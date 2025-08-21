import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { post } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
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

    // 원본 포스트 가져오기
    const originalPost = await db
      .select()
      .from(post)
      .where(eq(post.id, postId))
      .limit(1);

    if (originalPost.length === 0) {
      return NextResponse.json(
        { success: false, error: "Post not found" },
        { status: 404 }
      );
    }

    const original = originalPost[0];

    // 이미 repost인 경우 원본 포스트 ID를 사용
    const actualOriginalPostId = original.isRepost ? original.originalPostId : postId;

    // repost 생성
    const repostId = nanoid();
    await db.insert(post).values({
      id: repostId,
      content: original.content,
      userId: user.id,
      images: original.images,
      backgroundType: original.backgroundType,
      backgroundColor: original.backgroundColor,
      replySetting: original.replySetting,
      isRepost: true,
      originalPostId: actualOriginalPostId,
      likesCount: 0,
      repostCount: 0,
    });

    // 원본 포스트의 repost 카운트 증가
    await db
      .update(post)
      .set({ repostCount: sql`${post.repostCount} + 1` })
      .where(eq(post.id, actualOriginalPostId || postId));

    return NextResponse.json({
      success: true,
      message: "Post reposted successfully",
      repostId: repostId,
    });
  } catch (error) {
    console.error("Error reposting:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
