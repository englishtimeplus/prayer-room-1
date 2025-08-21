
"use client"

import { useIsMobile } from "@/hooks/use-mobile"
import { useState, useEffect, useRef } from "react"
import LeftSidebar from "./left-sidebar"
import Footer from "./footer"
import PostCreator from "./post-creator"
import PostComments from "./post-comments"
import { authClient } from "@/lib/auth-client"
import { Heart, MessageCircle, RefreshCcw, Send, Share, MoreHorizontal, Edit, Trash2, Flag, Link, Copy, Eye } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"

interface Post {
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
  user: {
    id: string
    name: string
    image?: string
  }
}

export default function FeedHome() {
  const isMobile = useIsMobile()
  const [activeTab, setActiveTab] = useState<"recommend" | "following">("recommend")
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPostForComments, setSelectedPostForComments] = useState<string | null>(null)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [editingPost, setEditingPost] = useState<Post | null>(null)
  const [editContent, setEditContent] = useState("")
  const [editBackgroundType, setEditBackgroundType] = useState<"gradient" | "solid">("gradient")
  const [editBackgroundColor, setEditBackgroundColor] = useState("")
  const [editImages, setEditImages] = useState<string[]>([])
  const [isUploadingEditImage, setIsUploadingEditImage] = useState(false)
  const editFileInputRef = useRef<HTMLInputElement>(null)
  
  const { data: session } = authClient.useSession()
  const router = useRouter()
  
  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/post/list')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setPosts(data.posts)
        }
      }
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  const handlePostCreated = () => {
    fetchPosts()
  }

  const handleLike = async (postId: string) => {
    try {
      const response = await fetch('/api/post/like', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ postId }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setPosts(prevPosts => 
            prevPosts.map(post => 
              post.id === postId 
                ? { 
                    ...post, 
                    isLiked: data.liked,
                    likesCount: data.liked ? post.likesCount + 1 : post.likesCount - 1
                  }
                : post
            )
          )
        }
      }
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  const handleRepost = async (postId: string) => {
    try {
      const response = await fetch('/api/post/repost', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ postId }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setPosts(prevPosts => 
            prevPosts.map(post => 
              post.id === postId 
                ? { ...post, repostCount: post.repostCount + 1 }
                : post
            )
          )
          // 새로운 포스트를 다시 불러와서 repost된 글이 보이도록 함
          fetchPosts()
        }
      }
    } catch (error) {
      console.error('Error reposting:', error)
    }
  }

  const handleShare = async (postId: string) => {
    try {
      const response = await fetch('/api/post/share', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ postId }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setPosts(prevPosts => 
            prevPosts.map(post => 
              post.id === postId 
                ? { ...post, shareCount: post.shareCount + 1 }
                : post
            )
          )
        }
      }
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  const handleCopyLink = async (postId: string) => {
    try {
      const url = `${window.location.origin}/post/${postId}`
      await navigator.clipboard.writeText(url)
      alert('링크가 복사되었습니다!')
    } catch (error) {
      console.error('Error copying link:', error)
      alert('링크 복사에 실패했습니다.')
    }
  }

  const handleReport = async (postId: string) => {
    // 신고 기능 구현
    try {
      const response = await fetch('/api/post/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ postId }),
      })

      if (response.ok) {
        alert('신고가 접수되었습니다.')
      }
    } catch (error) {
      console.error('Error reporting post:', error)
      alert('신고에 실패했습니다.')
    }
  }

  const handleEdit = (postId: string) => {
    const post = posts.find(p => p.id === postId)
    if (post) {
      setEditingPost(post)
      setEditContent(post.content)
      setEditBackgroundType(post.backgroundType)
      setEditBackgroundColor(post.backgroundColor)
      setEditImages(post.images || [])
    }
  }

  const handleEditSubmit = async () => {
    if (!editingPost) return

    try {
      const response = await fetch('/api/post/edit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          postId: editingPost.id,
          content: editContent,
          backgroundType: editBackgroundType,
          backgroundColor: editBackgroundColor,
          images: editImages,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setPosts(prevPosts =>
            prevPosts.map(post =>
              post.id === editingPost.id
                ? {
                    ...post,
                    content: editContent,
                    backgroundType: editBackgroundType,
                    backgroundColor: editBackgroundColor,
                    images: editImages,
                  }
                : post
            )
          )
          setEditingPost(null)
          setEditContent("")
          setEditBackgroundType("gradient")
          setEditBackgroundColor("")
          setEditImages([])
        }
      }
    } catch (error) {
      console.error('Error updating post:', error)
      alert('수정에 실패했습니다.')
    }
  }

  const handleEditImageUploadClick = () => {
    editFileInputRef.current?.click()
  }

  const handleEditFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return

    // Max 7 images total
    if (editImages.length + files.length > 7) {
      alert('최대 7장의 이미지만 업로드할 수 있습니다')
      return
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"]
    const validFiles = files.filter(file => {
      if (!allowedTypes.includes(file.type)) {
        alert(`${file.name} 은(는) 허용되지 않는 이미지 형식입니다 (JPEG, PNG, GIF, WebP)`) 
        return false
      }
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} 파일 크기는 5MB 이하여야 합니다`)
        return false
      }
      return true
    })

    if (validFiles.length === 0) return

    for (const file of validFiles) {
      await uploadEditImage(file)
    }
    // reset input to allow re-selecting the same file
    if (editFileInputRef.current) {
      editFileInputRef.current.value = ""
    }
  }

  const uploadEditImage = async (file: File) => {
    setIsUploadingEditImage(true)
    try {
      const formData = new FormData()
      formData.append('fileName', file)

      const response = await fetch('/api/post/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const data = await response.json()
      if (data.success && data.imageUrl) {
        setEditImages(prev => [...prev, data.imageUrl])
      }
    } catch (error) {
      console.error('Image upload error:', error)
      alert('이미지 업로드에 실패했습니다.')
    } finally {
      setIsUploadingEditImage(false)
    }
  }

  const removeEditImage = async (index: number) => {
    const imageUrl = editImages[index]
    setEditImages(prev => prev.filter((_, i) => i !== index))

    try {
      await fetch('/api/post/image/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fileName: imageUrl }),
      })
    } catch (err) {
      console.error('이미지 삭제 실패:', err)
    }
  }

  const backgroundOptions = [
    { type: "gradient", value: "from-pink-400 via-purple-500 to-indigo-500", label: "핑크 그라데이션" },
    { type: "gradient", value: "from-blue-400 via-teal-500 to-green-500", label: "블루 그라데이션" },
    { type: "gradient", value: "from-yellow-400 via-red-500 to-pink-500", label: "선셋 그라데이션" },
    { type: "solid", value: "bg-black", label: "블랙" },
    { type: "solid", value: "bg-white", label: "화이트" },
    { type: "solid", value: "bg-blue-500", label: "블루" },
    { type: "solid", value: "bg-green-500", label: "그린" },
    { type: "solid", value: "bg-red-500", label: "레드" },
  ]

  const handleDelete = async (postId: string) => {
    if (confirm('정말로 이 게시물을 삭제하시겠습니까?')) {
      try {
        const response = await fetch('/api/post/delete', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ postId }),
        })

        if (response.ok) {
          setPosts(prevPosts => prevPosts.filter(post => post.id !== postId))
          alert('게시물이 삭제되었습니다.')
        }
      } catch (error) {
        console.error('Error deleting post:', error)
        alert('삭제에 실패했습니다.')
      }
    }
  }

  const isMyPost = (postUserId: string) => {
    return session?.user?.id === postUserId
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <LeftSidebar />
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-2xl mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-8">
            <div className="text-2xl font-bold text-foreground">@</div>
            <div className="flex space-x-8">
              <button
                onClick={() => setActiveTab("recommend")}
                className={`pb-3 px-1 text-sm font-medium transition-colors ${
                  activeTab === "recommend"
                    ? "border-b-2 border-foreground text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                For you
              </button>
              <button
                onClick={() => setActiveTab("following")}
                className={`pb-3 px-1 text-sm font-medium transition-colors ${
                  activeTab === "following"
                    ? "border-b-2 border-foreground text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Following
              </button>
            </div>
          </div>
          <button className="p-2 hover:bg-accent rounded-lg transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </header>

      <div className="flex max-w-6xl mx-auto">
        {/* Main Content */}
        <main className="flex-1 max-w-2xl mx-auto">
          <PostCreator onPostCreated={handlePostCreated} />

          {loading ? (
            <div className="p-6 text-center text-muted-foreground">
              Loading posts...
            </div>
          ) : posts.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              No posts yet. Create the first one!
            </div>
          ) : (
            posts.map((post) => (
              <article key={post.id} className="border-b border-border p-6 hover:bg-accent/50 transition-colors">
                {/* Repost indicator */}
                {post.isRepost && (
                  <div className="flex items-center space-x-2 text-muted-foreground text-sm mb-3">
                    <RefreshCcw className="w-4 h-4" />
                    <span>@{post.user.name} reposted</span>
                  </div>
                )}
                <div className="flex space-x-4">
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 bg-gradient-to-br from-pink-400 via-purple-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                      {post.user?.image ? (
                        <img src={post.user.image} alt={post.user.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span className="text-white text-sm font-semibold">
                          {post.user?.name?.[0]?.toUpperCase() || 'U'}
                        </span>
                      )}
                    </div>
                    <div className="w-0.5 bg-border mt-2 flex-1 min-h-4"></div>
                  </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center space-x-2">
                          <span>@{post.user?.name || 'Unknown'}</span>
                          <span>•</span>
                          <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        {/* 3점 메뉴 */}
                        <DropdownMenu open={openMenuId === post.id} onOpenChange={(open) => setOpenMenuId(open ? post.id : null)}>
                          <DropdownMenuTrigger asChild>
                            <button className="p-1 rounded-full hover:bg-accent transition-colors">
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem className="cursor-pointer">
                           <div className="flex items-center" onClick={() => router.push(`/post/${post.id}`)}>
                              <Eye className="mr-2 h-4 w-4" />
                              게시물 보기
                            </div>
                          </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleCopyLink(post.id)}
                              className="cursor-pointer"
                            >
                              <Copy className="mr-2 h-4 w-4" />
                              링크 복사
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleReport(post.id)}
                              className="cursor-pointer"
                            >
                              <Flag className="mr-2 h-4 w-4" />
                              신고하기
                            </DropdownMenuItem>
                            
                            {isMyPost(post.user.id) && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={() => handleEdit(post.id)}
                                  className="cursor-pointer"
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  수정하기
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDelete(post.id)}
                                  className="cursor-pointer text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  삭제하기
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="mt-2">
                        <div className={`${
                          post.backgroundType === "gradient" 
                            ? `bg-gradient-to-br ${post.backgroundColor}`
                            : post.backgroundColor
                        } rounded-lg p-4 shadow-sm`}>
                          <p className={`text-sm leading-relaxed ${
                            post.backgroundColor === 'bg-white' 
                              ? 'text-black' 
                              : 'text-white'
                          }`}>
                            {post.content}
                          </p>
                        </div>

                        {post.images && post.images.length > 0 && (
                          <div className="mt-3 grid gap-2 grid-cols-2 sm:grid-cols-3">
                            {post.images.map((image, index) => (
                              <img 
                                key={index}
                                src={image} 
                                alt={`Post image ${index + 1}`} 
                                className="w-full h-32 rounded-lg object-cover"
                              />
                            ))}
                          </div>
                        )}

                      <div className="flex items-center space-x-6 mt-4 text-muted-foreground">
                        {/* like button */}
                        <button 
                          onClick={() => handleLike(post.id)}
                          className={`flex items-center space-x-2 hover:text-foreground transition-colors group ${
                            post.isLiked ? 'text-red-500' : ''
                          }`}
                        >
                            <div className="p-2 rounded-full group-hover:bg-accent transition-colors">
                              <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-current' : ''}`} />
                            </div>
                            <span className="text-sm">{post.likesCount}</span>
                        </button>
                        {/* comment button */}
                          <button 
                            onClick={() => setSelectedPostForComments(post.id)}
                            className="flex items-center space-x-2 hover:text-foreground transition-colors group"
                          >
                            <div className="p-2 rounded-full group-hover:bg-accent transition-colors">
                              <MessageCircle className="w-4 h-4" />
                            </div>
                            <span className="text-sm">{post.commentsCount || 0}</span>
                          </button>
                        {/* repost button */}
                        <button 
                          onClick={() => handleRepost(post.id)}
                          className="flex items-center space-x-2 hover:text-foreground transition-colors group"
                        >
                          <div className="p-2 rounded-full group-hover:bg-accent transition-colors">
                            <RefreshCcw className="w-4 h-4" />
                          </div>
                          <span className="text-sm">{post.repostCount || 0}</span>
                        </button>
                          {/* share button */}
                          <button 
                            onClick={() => handleShare(post.id)}
                            className="flex items-center space-x-2 hover:text-foreground transition-colors group"
                          >
                            <div className="p-2 rounded-full group-hover:bg-accent transition-colors">
                              <Send className="w-4 h-4" />
                            </div>
                            <span className="text-sm">{post.shareCount || 0}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            )}
        </main>
      </div>
      
      {/* Comments Modal */}
      {selectedPostForComments && (
        <PostComments
          postId={selectedPostForComments}
          isOpen={!!selectedPostForComments}
          onClose={() => setSelectedPostForComments(null)}
          commentsCount={posts.find(p => p.id === selectedPostForComments)?.commentsCount || 0}
          onCommentsUpdate={(count) => {
            setPosts(prevPosts => 
              prevPosts.map(post => 
                post.id === selectedPostForComments 
                  ? { ...post, commentsCount: count }
                  : post
              )
            )
          }}
        />
      )}

      {/* Edit Post Dialog */}
      <Dialog open={!!editingPost} onOpenChange={(open) => !open && setEditingPost(null)}>
        <DialogContent className="max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle>게시물 수정</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Content */}
            <div>
              <label className="block text-sm font-medium mb-2">내용</label>
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="무슨 일이 일어나고 있나요?"
                className="min-h-20 resize-none"
                maxLength={280}
              />
              <div className="text-right text-xs text-muted-foreground mt-1">
                {editContent.length}/280
              </div>
            </div>

            {/* Background Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">배경</label>
              <div className="grid grid-cols-4 gap-2">
                {backgroundOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setEditBackgroundType(option.type as "gradient" | "solid")
                      setEditBackgroundColor(option.value)
                    }}
                    className={`w-full h-12 rounded-lg border-2 transition-all ${
                      editBackgroundColor === option.value
                        ? 'border-foreground scale-105'
                        : 'border-border hover:border-muted-foreground'
                    } ${
                      option.type === "gradient" 
                        ? `bg-gradient-to-br ${option.value}`
                        : option.value
                    }`}
                    title={option.label}
                  />
                ))}
              </div>
            </div>

            {/* Preview */}
            <div>
              <label className="block text-sm font-medium mb-2">미리보기</label>
              <div className={`${
                editBackgroundType === "gradient" 
                  ? `bg-gradient-to-br ${editBackgroundColor}`
                  : editBackgroundColor
              } rounded-lg p-4 shadow-sm`}>
                <p className={`text-sm leading-relaxed ${
                  editBackgroundColor === 'bg-white' 
                    ? 'text-black' 
                    : 'text-white'
                }`}>
                  {editContent || "내용을 입력하세요..."}
                </p>
              </div>
            </div>

            {/* Images */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium">이미지</label>
                <div className="flex items-center space-x-2">
                  <input
                    ref={editFileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleEditFileSelect}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleEditImageUploadClick}
                    disabled={isUploadingEditImage || editImages.length >= 7}
                    title={editImages.length >= 7 ? '최대 7장까지 가능합니다' : '이미지 추가'}
                  >
                    {isUploadingEditImage ? '업로드 중...' : '이미지 추가'}
                  </Button>
                </div>
              </div>

              {editImages.length > 0 && (
                <div className="mt-3 grid gap-2 grid-cols-2 sm:grid-cols-3">
                  {editImages.map((image, index) => (
                    <div key={`${image}-${index}`} className="relative">
                      <img
                        src={image}
                        alt={`Edit image ${index + 1}`}
                        className="w-full h-32 rounded-lg object-cover"
                      />
                      <button
                        onClick={() => removeEditImage(index)}
                        className="absolute top-2 right-2 w-6 h-6 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors"
                        aria-label="remove image"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex space-x-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setEditingPost(null)}
                className="flex-1"
              >
                취소
              </Button>
              <Button
                onClick={handleEditSubmit}
                disabled={!editContent.trim()}
                className="flex-1"
              >
                수정
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      <Footer />
    </div>
  )
}
