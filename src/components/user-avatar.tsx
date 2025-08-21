import type { User } from "@/lib/types"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Bell } from "lucide-react"

type UserProps = {
   user: User | null
}

export default function UserAvatar({ user }: UserProps) {
   console.log("user : ", user)
   return (
    <div className="flex flex-1 items-center justify-between">
    <div className="flex items-center gap-2">
    <Avatar>
       <AvatarImage src={user?.image  || ''} alt="John Doe" />
       <AvatarFallback className="text-6xl font-bold">
          {user?.name.charAt(0)}
       </AvatarFallback>
    </Avatar>
    <h1 className="text-xl font-semibold"> {user?.name} </h1>
    </div>
    <div className="flex items-center gap-4">
   
       <Button variant="outline" size="icon">
          <Bell className="h-4 w-4" />
          <span className="sr-only">Notifications</span>
       </Button>
    </div>
 </div>
   )
}
