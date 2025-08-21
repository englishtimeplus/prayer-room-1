'use client'

import Link from "next/link"    
import UserAvatar from "@/components/user-avatar";
import { authClient } from "@/lib/auth-client" 
import { User } from "@/lib/types" 
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogOut, User as UserIcon } from "lucide-react"

export default function Dashboard() {
  const { 
    data: session, 
    isPending,
    error,
    refetch
  } = authClient.useSession() 

  const handleSignOut = async () => {
    try {
      await authClient.signOut()
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div>
        {session?.user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="rounded-full focus:outline-none">
                <UserAvatar user={session.user as User} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem className="cursor-pointer">
                <UserIcon className="mr-2 h-4 w-4" />
                <Link href="/profile">Profile</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        </div>
      </div>
      
      {!session && (
        <div className="flex gap-4">
          <Link href="/sign-in" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            Login
          </Link> 
          <Link href="/sign-up" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            Register
          </Link>
        </div>
      )}
      
      {isPending && <p>Loading...</p>}
      {error && <p className="text-red-500">Error: {error.message}</p>}
      {session?.user && <p>Welcome, {session.user.name}!</p>}
    </div>
  )
}
