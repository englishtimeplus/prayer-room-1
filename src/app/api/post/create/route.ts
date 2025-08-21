import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { post } from "@/db/schema";
import { ulid } from "ulid";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { content, backgroundType, backgroundColor, images, replySetting } = body;

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    const newPost = await db.insert(post).values({
      id: ulid(),
      content: content.trim(),
      userId: session.user.id,
      images: images || [],
      backgroundType: backgroundType || "gradient",
      backgroundColor: backgroundColor || "from-pink-400 via-purple-500 to-indigo-500",
      replySetting: replySetting || "everyone",
    }).returning();

    return NextResponse.json({ 
      success: true, 
      post: newPost[0] 
    });

  } catch (error) {
    console.error("Create post error:", error);
    return NextResponse.json(
      { error: "Failed to create post" }, 
      { status: 500 }
    );
  }
}
