import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { post } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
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

    const { postId } = await request.json();
    if (!postId) {
      return NextResponse.json(
        { success: false, error: "Post ID is required" },
        { status: 400 }
      );
    }

    // 포스트 존재 확인
    const existingPost = await db
      .select()
      .from(post)
      .where(eq(post.id, postId))
      .limit(1);

    if (existingPost.length === 0) {
      return NextResponse.json(
        { success: false, error: "Post not found" },
        { status: 404 }
      );
    }

    // 포스트의 share 카운트 증가
    await db
      .update(post)
      .set({ shareCount: sql`${post.shareCount} + 1` })
      .where(eq(post.id, postId));

    return NextResponse.json({
      success: true,
      message: "Post shared successfully",
    });
  } catch (error) {
    console.error("Error sharing:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
