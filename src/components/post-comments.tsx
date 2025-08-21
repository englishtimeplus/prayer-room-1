"use client"

import { useState, useEffect, useRef } from "react"
import { Heart, MessageCircle, Send, Smile } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea" 
import Picker from "@emoji-mart/react"

interface Comment {
  id: string
  content: string
  userId: string
  postId: string
  parentId?: string
  likesCount: number
  isLiked: boolean
  createdAt: string
  user: {
    id: string
    name: string
    image?: string
  }
  replies?: Comment[]
}

interface PostCommentsProps {
  postId: string
  isOpen: boolean
  onClose: () => void
  commentsCount: number
  onCommentsUpdate: (count: number) => void
}

export default function PostComments({ 
  postId, 
  isOpen, 
  onClose, 
  commentsCount, 
  onCommentsUpdate 
}: PostCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState("")
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState("")
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showReplyEmojiPicker, setShowReplyEmojiPicker] = useState(false)
  const [emojiPickerPosition, setEmojiPickerPosition] = useState({ top: 0, left: 0 })

  const commentTextareaRef = useRef<HTMLTextAreaElement>(null)
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null)
  const emojiButtonRef = useRef<HTMLButtonElement>(null)
  const replyEmojiButtonRef = useRef<HTMLButtonElement>(null)

  const fetchComments = async () => {
    if (!isOpen) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/comment/list?postId=${postId}`)
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setComments(data.comments)
          onCommentsUpdate(data.comments.length)
        }
      }
    } catch (error) {
      console.error('Error fetching comments:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchComments()
  }, [isOpen, postId])

  const handleCommentSubmit = async () => {
    if (!newComment.trim()) return

    setSubmitting(true)
    try {
      const response = await fetch('/api/comment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: newComment,
          postId,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setNewComment("")
          fetchComments()
        }
      }
    } catch (error) {
      console.error('Error creating comment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleReplySubmit = async (parentId: string) => {
    if (!replyContent.trim()) return

    setSubmitting(true)
    try {
      const response = await fetch('/api/comment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: replyContent,
          postId,
          parentId,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setReplyContent("")
          setReplyingTo(null)
          fetchComments()
        }
      }
    } catch (error) {
      console.error('Error creating reply:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCommentLike = async (commentId: string) => {
    try {
      const response = await fetch('/api/comment/like', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ commentId }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setComments(prevComments => 
            updateCommentLikes(prevComments, commentId, data.liked)
          )
        }
      }
    } catch (error) {
      console.error('Error toggling comment like:', error)
    }
  }

  const updateCommentLikes = (comments: Comment[], commentId: string, liked: boolean): Comment[] => {
    return comments.map(comment => {
      if (comment.id === commentId) {
        return {
          ...comment,
          isLiked: liked,
          likesCount: liked ? comment.likesCount + 1 : comment.likesCount - 1
        }
      }
      if (comment.replies) {
        return {
          ...comment,
          replies: updateCommentLikes(comment.replies, commentId, liked)
        }
      }
      return comment
    })
  } 

  const handleEmojiButtonClick = (isReply: boolean = false) => {
    const buttonRef = isReply ? replyEmojiButtonRef : emojiButtonRef
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      const windowWidth = window.innerWidth
      const pickerWidth = 350 // Approximate emoji picker width
      
      setEmojiPickerPosition({
        top: rect.top - 350, // Position above the button
        left: Math.min(Math.max(rect.left + rect.width / 2, pickerWidth / 2), windowWidth - pickerWidth / 2)
      })
    }
    
    if (isReply) {
      setShowReplyEmojiPicker(!showReplyEmojiPicker)
      setShowEmojiPicker(false)
    } else {
      setShowEmojiPicker(!showEmojiPicker)
      setShowReplyEmojiPicker(false)
    }
  }

 
  const renderComment = (comment: Comment, depth: number = 0) => (
    <div key={comment.id} className={`${depth > 0 ? 'ml-8 mt-3' : 'mt-4'} border-l-2 border-border/30 pl-4`}>
      <div className="flex space-x-3">
        <div className="w-8 h-8 bg-gradient-to-br from-pink-400 via-purple-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0">
          {comment.user?.image ? (
            <img src={comment.user.image} alt={comment.user.name} className="w-full h-full rounded-full object-cover" />
          ) : (
            <span className="text-white text-xs font-semibold">
              {comment.user?.name?.[0]?.toUpperCase() || 'U'}
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <span className="font-medium">@{comment.user?.name || 'Unknown'}</span>
            <span>•</span>
            <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
          </div>

          <p className="mt-1 text-sm text-foreground leading-relaxed">
            {comment.content}
          </p>

          <div className="flex items-center space-x-4 mt-2 text-muted-foreground">
            <button 
              onClick={() => handleCommentLike(comment.id)}
              className={`flex items-center space-x-1 hover:text-foreground transition-colors ${
                comment.isLiked ? 'text-red-500' : ''
              }`}
            >
              <Heart className={`w-3 h-3 ${comment.isLiked ? 'fill-current' : ''}`} />
              <span className="text-xs">{comment.likesCount}</span>
            </button>

            <button 
              onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
              className="flex items-center space-x-1 hover:text-foreground transition-colors"
            >
              <MessageCircle className="w-3 h-3" />
              <span className="text-xs">Reply</span>
            </button>
          </div>

          {replyingTo === comment.id && (
            <div className="mt-3 space-y-2">
              <div className="relative">
                <Textarea
                  ref={replyTextareaRef}
                  placeholder="Write a reply..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  className="min-h-[60px] text-sm pr-10"
                />
                <button
                  ref={replyEmojiButtonRef}
                  type="button"
                  onClick={() => handleEmojiButtonClick(true)}
                  className="emoji-button absolute right-2 top-2 p-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Smile className="w-4 h-4" />
                </button>
              </div>
              <div className="flex space-x-2">
                <Button 
                  size="sm" 
                  onClick={() => handleReplySubmit(comment.id)}
                  disabled={submitting || !replyContent.trim()}
                >
                  Reply
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => {
                    setReplyingTo(null)
                    setReplyContent("")
                    setShowReplyEmojiPicker(false)
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-2">
              {comment.replies.map(reply => renderComment(reply, depth + 1))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-background border border-border rounded-lg w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Comments ({commentsCount})</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="text-center text-muted-foreground py-8">
              Loading comments...
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              No comments yet. Be the first to comment!
            </div>
          ) : (
            <div className="space-y-1">
              {comments.map(comment => renderComment(comment))}
            </div>
          )}
        </div>

        {/* Comment Input */}
        <div className="p-4 border-t border-border">
          <div className="space-y-3">
            <div className="relative">
              <Textarea
                ref={commentTextareaRef}
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[80px] pr-10"
              />
              <button
                ref={emojiButtonRef}
                type="button"
                onClick={() => handleEmojiButtonClick()}
                className="absolute right-2 top-2 p-1 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Smile className="w-4 h-4" />
              </button>
            </div>
            <div className="flex justify-end">
              <Button 
                onClick={handleCommentSubmit}
                disabled={submitting || !newComment.trim()}
                className="flex items-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Comment</span>
              </Button>
            </div>
          </div>
        </div> 
        {/* Emoji Picker */}
        {showEmojiPicker && (
          <div
            className="fixed z-50"
            style={{
              top: emojiPickerPosition.top,
              left: emojiPickerPosition.left,
            }}
          >
            <Picker
              onEmojiSelect={(emoji: any) => {
                setNewComment((prev) => prev + emoji.native)
                commentTextareaRef.current?.focus()
                setShowEmojiPicker(false)
              }}
            />
          </div>
        )}

        {/* Reply Emoji Picker */}
        {showReplyEmojiPicker && (
          <div
            className="fixed z-50"
            style={{
              top: emojiPickerPosition.top,
              left: emojiPickerPosition.left,
            }}
          >
            <Picker
              onEmojiSelect={(emoji: any) => {
                setReplyContent((prev) => prev + emoji.native)
                replyTextareaRef.current?.focus()
                setShowReplyEmojiPicker(false)
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
