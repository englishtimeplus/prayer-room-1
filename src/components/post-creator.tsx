"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

type BackgroundType = "gradient" | "solid"
type ReplySetting = "everyone" | "following" | "verified" | "mentioned"

interface PostCreatorProps {
  onPostCreated?: () => void
}

export default function PostCreator({ onPostCreated }: PostCreatorProps) {
  const [postText, setPostText] = useState("")
  const [replySetting, setReplySetting] = useState<ReplySetting>("everyone")
  const [backgroundType, setBackgroundType] = useState<BackgroundType>("gradient")
  const [backgroundColor, setBackgroundColor] = useState("from-pink-400 via-purple-500 to-indigo-500")
  const [isBackgroundDialogOpen, setIsBackgroundDialogOpen] = useState(false)
  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [isPosting, setIsPosting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getReplySettingIcon = (setting: string) => {
    switch (setting) {
      case "everyone":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        )
      case "following":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        )
      case "verified":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        )
      case "mentioned":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        )
      default:
        return null
    }
  }

  const getReplySettingText = (setting: string) => {
    switch (setting) {
      case "everyone":
        return "Everyone can reply"
      case "following":
        return "Accounts you follow"
      case "verified":
        return "Verified accounts"
      case "mentioned":
        return "Only accounts you mention"
      default:
        return "Everyone can reply"
    }
  }

  const getBackgroundStyle = () => {
    if (backgroundType === "gradient") {
      return `bg-gradient-to-br ${backgroundColor}`
    } else {
      return backgroundColor
    }
  }

  const getBackgroundStyleWithFallback = () => {
    if (backgroundType === "gradient") {
      return `bg-gradient-to-br ${backgroundColor} shadow-sm`
    } else {
      return `${backgroundColor} shadow-sm`
    }
  }

  const handleBackgroundTypeChange = (type: BackgroundType) => {
    setBackgroundType(type)
    // Set appropriate default color for the new type
    if (type === "gradient") {
      setBackgroundColor("from-pink-400 via-purple-500 to-indigo-500")
    } else {
      setBackgroundColor("bg-blue-500")
    }
  }

  const handlePost = async () => {
    if (!postText.trim()) return;
    
    setIsPosting(true);
    try {
      const response = await fetch('/api/post/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: postText,
          backgroundType,
          backgroundColor,
          images: imagePreviews.length > 0 ? imagePreviews : [],
          replySetting,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create post');
      }

      const data = await response.json();
      if (data.success) {
        setPostText("");
        setSelectedImages([]);
        setImagePreviews([]);
        setReplySetting("everyone");
        setBackgroundType("gradient");
        setBackgroundColor("from-pink-400 via-purple-500 to-indigo-500");
        
        if (onPostCreated) {
          onPostCreated();
        }
      }
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post. Please try again.');
    } finally {
      setIsPosting(false);
    }
  }

  // const gradientOptions = [
  //   "from-pink-400 via-purple-500 to-indigo-500",
  //   "from-blue-400 via-cyan-500 to-teal-500",
  //   "from-green-400 via-emerald-500 to-teal-500",
  //   "from-orange-400 via-red-500 to-pink-500",
  //   "from-indigo-400 via-purple-500 to-pink-500",
  //   "from-teal-400 via-blue-500 to-indigo-500"
  // ]

  const gradientOptions = [
    // 보라색 계열
    'bg-gradient-to-r from-purple-500 to-pink-500',
    'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500',
    'bg-gradient-to-r from-slate-900 via-purple-900 to-slate-900',
  
    // 파란색 계열
    'bg-gradient-to-r from-blue-700 via-blue-800 to-gray-900',
    'bg-gradient-to-r from-cyan-500 to-blue-500',
    'bg-gradient-to-r from-sky-400 to-cyan-300',
  
    // 초록색 계열
    'bg-gradient-to-r from-green-400 to-blue-500',
    'bg-gradient-to-r from-emerald-500 to-lime-600',
    'bg-gradient-to-r from-teal-400 to-yellow-200',
  
    // 주황색 & 노란색 계열
    'bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500',
    'bg-gradient-to-r from-orange-400 to-rose-400',
    'bg-gradient-to-r from-amber-200 to-yellow-400',
  
    // 붉은색 계열
    'bg-gradient-to-r from-red-500 to-orange-500',
    'bg-gradient-to-r from-rose-400 to-red-500',
    'bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500',
  
    // 어두운 테마 계열
    'bg-gradient-to-r from-gray-700 via-gray-900 to-black',
    'bg-gradient-to-r from-gray-200 via-gray-400 to-gray-600',
    'bg-gradient-to-r from-slate-500 to-slate-800',
  
    // 독특한 조합
    'bg-gradient-to-r from-rose-300 to-rose-500',
    'bg-gradient-to-r from-lime-400 to-lime-500',
  ];

  const solidOptions = [
    // 기본 색상
    'bg-slate-900', // 아주 어두운 회색 (검정에 가까움)
    'bg-gray-500',   // 중간 회색
    'bg-zinc-300',   // 밝은 회색
    'bg-white',      // 흰색
  
    // 빨강 & 주황 계열
    'bg-red-500',
    'bg-orange-500',
    'bg-amber-400',
  
    // 노랑 & 초록 계열
    'bg-yellow-300',
    'bg-lime-400',
    'bg-green-500',
    'bg-emerald-600',
  
    // 파랑 & 청록 계열
    'bg-teal-400',
    'bg-cyan-500',
    'bg-sky-600',
    'bg-blue-700',
  
    // 보라 & 분홍 계열
    'bg-indigo-600',
    'bg-violet-500',
    'bg-purple-600',
    'bg-fuchsia-500',
    'bg-pink-500',
  ];

  const handleImageUpload = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return

    // Check if adding these files would exceed the limit
    if (selectedImages.length + files.length > 7) {
      alert("You can upload a maximum of 7 images")
      return
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"]
    const validFiles = files.filter(file => {
      if (!allowedTypes.includes(file.type)) {
        alert(`${file.name} is not a valid image file (JPEG, PNG, GIF, or WebP)`)
        return false
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert(`${file.name} file size must be less than 5MB`)
        return false
      }
      return true
    })

    if (validFiles.length === 0) return

    setSelectedImages(prev => [...prev, ...validFiles])
    
    // Create previews
    const newPreviews: string[] = []
    for (const file of validFiles) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        newPreviews.push(result)
        if (newPreviews.length === validFiles.length) {
          setImagePreviews(prev => [...prev, ...newPreviews])
        }
      }
      reader.readAsDataURL(file)
    }

    // Upload images
    for (const file of validFiles) {
      await uploadImage(file)
    }
  }

  const uploadImage = async (file: File) => {
    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("fileName", file)

      const response = await fetch("/api/post/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const data = await response.json()
      if (data.success) {
        setImagePreviews(prev => {
          const newPreviews = [...prev]
          const fileIndex = selectedImages.findIndex(img => img.name === file.name)
          if (fileIndex !== -1) {
            newPreviews[fileIndex] = data.imageUrl
          }
          return newPreviews
        })
      }
    } catch (error) {
      console.error("Image upload error:", error)
      alert("Failed to upload image. Please try again.")
      // Remove failed image from arrays
      const fileIndex = selectedImages.findIndex(img => img.name === file.name)
      if (fileIndex !== -1) {
        setSelectedImages(prev => prev.filter((_, index) => index !== fileIndex))
        setImagePreviews(prev => prev.filter((_, index) => index !== fileIndex))
      }
    } finally {
      setIsUploading(false)
    }
  }

  const removeImage = async (index: number) => {
    const imageUrl = imagePreviews[index]
    
    setSelectedImages(prev => prev.filter((_, i) => i !== index))
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
    
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    
    try {
      const res = await fetch("/api/post/image/delete", {
        method: "DELETE",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fileName: imageUrl }),
      })
      if (!res.ok) {
        throw new Error("Failed to delete image")
      }
      const data = await res.json()
      console.log(data)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="border-b border-border p-6">
      <div className="flex items-start space-x-4">
        <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </div>
        <div className="flex-1">
          {/* Background Preview Indicator */}
 
          <textarea
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            placeholder="Start a thread..."
            className={`w-full text-lg resize-none focus:outline-none p-4 rounded-lg transition-all duration-200 ${
              backgroundType === "gradient" 
                ? `bg-gradient-to-br ${backgroundColor} shadow-sm` 
                : `${backgroundColor} shadow-sm`
            } ${
              backgroundColor === 'bg-white'
                ? 'text-black placeholder:text-black/70'
                : postText.trim() 
                  ? 'text-white placeholder:text-white/70' 
                  : 'text-foreground placeholder:text-muted-foreground'
            }`}
            rows={3}
          /> 

          {/* Image Previews */}
          {imagePreviews.length > 0 && (
            <div className="mt-3 grid gap-2 grid-cols-2 sm:grid-cols-3">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative">
                  <img 
                    src={preview} 
                    alt={`Preview ${index + 1}`} 
                    className="w-full h-32 rounded-lg object-cover"
                  />
                  <button
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 w-6 h-6 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center space-x-4">
       
              <button 
                className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50" 
                onClick={handleImageUpload}
                disabled={isUploading || selectedImages.length >= 7}
                title={selectedImages.length >= 7 ? "Maximum 7 images allowed" : "Add image"}
              >
                {isUploading ? (
                  <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                )}
              </button>
              {/* Background Color Selection Button */}
              <Dialog open={isBackgroundDialogOpen} onOpenChange={setIsBackgroundDialogOpen}>
                <DialogTrigger asChild>
                  <button className={`flex items-center space-x-2 p-2 text-muted-foreground hover:text-foreground transition-all duration-200 ${
                    backgroundColor !== (backgroundType === "gradient" ? "from-pink-400 via-purple-500 to-indigo-500" : "bg-blue-500")
                      ? "text-blue-500"
                      : ""
                  }`}>
                    <div className={`w-5 h-5 rounded-full ${getBackgroundStyleWithFallback()}`}></div> 
                  </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Choose Background Style</DialogTitle>
                  </DialogHeader>

                  <div className="space-y-6">
                    {/* Style Type Toggle */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">Style Type</span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleBackgroundTypeChange("gradient")}
                          className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border transition-all ${
                            backgroundType === "gradient"
                              ? "bg-blue-500 text-white border-blue-500 shadow-sm"
                              : "bg-muted text-muted-foreground border border-border hover:bg-accent"
                          }`}
                        >
                          {/* Gradient 미리보기 */}
                          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-pink-400 to-indigo-500"></div>
                          <span className="text-xs font-medium">Gradient</span>
                        </button>
                        <button
                          onClick={() => handleBackgroundTypeChange("solid")}
                          className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border transition-all ${
                            backgroundType === "solid"
                              ? "bg-blue-500 text-white border-blue-500 shadow-sm"
                              : "bg-muted text-muted-foreground border border-border hover:bg-accent"
                          }`}
                        >
                          {/* Solid 미리보기 */}
                          <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                          <span className="text-xs font-medium">Solid</span>
                        </button>
                      </div>
                    </div>

                    {/* Color Options Grid */}
                    <div className="grid grid-cols-6 gap-3">
                      {(backgroundType === "gradient" ? gradientOptions : solidOptions).map((option) => (
                        <button
                          key={option}
                          onClick={() => {
                            setBackgroundColor(option)
                            setIsBackgroundDialogOpen(false)
                          }}
                          className={`w-12 h-12 rounded-full border-2 transition-all flex items-center justify-center ${
                            backgroundColor === option
                              ? "border-blue-500 scale-110 shadow-md"
                              : "border-border hover:border-foreground/50"
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-full ${option}`}></div>
                        </button>
                      ))}
                    </div>

                    {/* Preview Box */}
                    <div className="p-4 rounded-lg border border-border bg-muted/50">
                      <span className="text-xs text-muted-foreground">Preview</span> 
                      <textarea
                        disabled
                        placeholder="Start a thread..."
                        className={`mt-3 w-full text-lg resize-none focus:outline-none p-4 rounded-lg transition-all duration-200 ${
                          backgroundType === "gradient"
                            ? `bg-gradient-to-br ${backgroundColor} shadow-sm`
                            : `${backgroundColor} shadow-sm`
                        } ${
                          backgroundColor === 'bg-white'
                            ? 'text-black placeholder:text-black/70'
                            : 'text-white placeholder:text-white/70'
                        }`}
                        rows={3}
                      />
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors">
                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      {getReplySettingIcon(replySetting)}
                    </div>
                    <span className="text-sm">{getReplySettingText(replySetting)}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64 p-0" align="start">
                  <div className="p-4 border-b border-border">
                    <div className="text-sm font-medium text-foreground mb-1">Who can reply?</div>
                    <div className="text-xs text-muted-foreground">Choose who can reply to this post. Anyone mentioned can always reply.</div>
                  </div>
                  <DropdownMenuItem 
                    className="flex items-center justify-between p-4 cursor-pointer"
                    onClick={() => setReplySetting("everyone")}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                      </div>
                      <span className="text-sm">Everyone</span>
                    </div>
                    {replySetting === "everyone" && (
                      <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                      </svg>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="flex items-center justify-between p-4 cursor-pointer"
                    onClick={() => setReplySetting("following")}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                        </svg>
                      </div>
                      <span className="text-sm">Accounts you follow</span>
                    </div>
                    {replySetting === "following" && (
                      <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                      </svg>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="flex items-center justify-between p-4 cursor-pointer"
                    onClick={() => setReplySetting("verified")}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                      </div>
                      <span className="text-sm">Verified accounts</span>
                    </div>
                    {replySetting === "verified" && (
                      <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                      </svg>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="flex items-center justify-between p-4 cursor-pointer"
                    onClick={() => setReplySetting("mentioned")}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">@</span>
                      </div>
                      <span className="text-sm">Only accounts you mention</span>
                    </div>
                    {replySetting === "mentioned" && (
                      <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                      </svg>
                    )}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <Button 
              size="sm" 
              disabled={!postText.trim() || isPosting} 
              className="rounded-full px-6" 
              onClick={handlePost}
            >
              {isPosting ? "Posting..." : "Post"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
