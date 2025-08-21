"use client"

import { useRouter } from "next/navigation"
import PostViewComment from "@/components/post-view-comment"
import Image from "next/image"

interface PostUser {
  id: string
  name: string
  image?: string
}

export interface PostDetail {
  id: string
  content: string
  images?: string[]
  backgroundType: "gradient" | "solid"
  backgroundColor: string
  replySetting: string
  createdAt: string
  likesCount: number
  isLiked: boolean
  commentsCount: number
  repostCount: number
  shareCount: number
  isRepost: boolean
  originalPostId?: string
  user: PostUser
}

interface PostViewProps {
  data: PostDetail
}

export default function PostView({ data }: PostViewProps) {
  const router = useRouter()

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}/post/${data.id}`
      await navigator.clipboard.writeText(url)
      alert("링크가 복사되었습니다!")
    } catch (err) {
      alert("링크 복사에 실패했습니다.")
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => router.back()} className="text-sm text-muted-foreground hover:text-foreground">
          ← Back
        </button>
        
      </div>

      <article className="border border-border rounded-lg p-4">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
          <span>@{data.user?.name || "Unknown"}</span>
          <span>•</span>
          <span>{new Date(data.createdAt).toLocaleString()}</span>
        </div>
        <div className={`rounded-lg p-4 shadow-sm ${data.backgroundType === "gradient" ? `bg-gradient-to-br ${data.backgroundColor}` : data.backgroundColor}`}>
          <p className={`text-sm leading-relaxed ${data.backgroundColor === 'bg-white' ? 'text-black' : 'text-white'}`}>
            {data.content}
          </p>
        </div>

        {data.images && data.images.length > 0 && (
          <div className="mt-3 grid gap-2 grid-cols-2 sm:grid-cols-3">
            {data.images.map((image, index) => (
              <Image key={`${image}-${index}`} src={image} alt={`Post image ${index + 1}`} className="w-full h-32 rounded-lg object-cover" width={100} height={100} />
            ))}
          </div>
        )}
      </article>   
    </div>
  )
}


