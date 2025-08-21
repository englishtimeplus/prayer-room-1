'use client'
import { GoogleIcon } from "@/components/google-icon"
import { signInWithGoogle } from "../action/google-auth-action"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import SignUpForm from "./sign-up-form"

export default function SignUpPage() {
    return (
       <div>
          <SignUpForm />
       
      <div>
         <p className="mt-2 text-sm text-muted-foreground dark:text-muted-foreground">
                  Already have an account?{" "}
                  <Link
                     href="/sign-in"
                     className="font-medium text-primary hover:text-primary/90 dark:text-primary hover:dark:text-primary/90"
                  >
                     Sign In
                  </Link>
               </p>
               <div className="mt-8">
                  <Button variant="outline" className="w-full" onClick={signInWithGoogle}>
                     <GoogleIcon className="size-4" aria-hidden={true} />
                     Login with Google
                  </Button>
               </div>
            </div>
            </div>
   )
}