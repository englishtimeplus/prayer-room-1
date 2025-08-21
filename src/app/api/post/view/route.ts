import { db } from "@/db"
import { post } from "@/db/schema"
import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    console.log("id :",id)
    if (!id) {
        return NextResponse.json({ error: "id is required" }, { status: 400 })
    }
    const postData = await db
      .select()
      .from(post)
      .where(eq(post.id, id))
      .limit(1)

    if (postData.length === 0) {
        return NextResponse.json({ error: "post not found" }, { status: 404 })
    } 

    return NextResponse.json({ post: postData[0] })
}