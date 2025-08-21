"use client"

import { Button } from "@/components/ui/button"
import {
   Form,
   FormControl,
   FormField,
   FormItem,
   FormLabel,
   FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { formSchema } from "@/lib/auth-schema"

import { zodResolver } from "@hookform/resolvers/zod"
import { redirect } from "next/navigation"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { useState } from "react"
import { Loader2Icon, XIcon } from "lucide-react"
import Image from "next/image"

async function sendEmail(email: string, type: string, name: string) {
   try {
   const res = await fetch("/api/email/send", {
      method: "POST",
      body: JSON.stringify({ email, type, name }),
   })
   const data = await res.json()
      console.log(data)
   }
   catch (error) {
      console.error(error)
   }
}

export default function SignUpForm() {
   const [prevImage, setPrevImage] = useState<string>("")
   const [loading, setLoading] = useState(false)
   const form = useForm<z.infer<typeof formSchema>>({
      resolver: zodResolver(formSchema),
      defaultValues: {
         name: "",
         email: "",
         password: "",
         image: ""
      },
   })

   async function onSubmit(values: z.infer<typeof formSchema>) {
      const { name, email, password } = values;
      await authClient.signUp.email({
         email,
         password,
         name,
         image: prevImage,
      }, {
         onRequest: () => {
            toast("Signing up...")
         },
         onSuccess: () => {
            form.reset()
            //
            sendEmail(email, "verification", name)
            redirect("/sign-in")
         },
         onError: (ctx) => {
            toast.error(ctx.error.message);
         },
      });
   }
   const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
      e.preventDefault()
      const fileName = e.target.files?.[0];
      if (fileName) {
         setLoading(true)
         const formData = new FormData()
         formData.append("fileName", fileName)
         try {
            const res = await fetch("/api/avatar/upload", {
               method: "POST",
               body: formData,
            })
            const data = await res.json()
            if (data.success) {
               setPrevImage(data.imageUrl)
               toast.success("Avatar uploaded successfully")
            }
            else {
               toast.error(data.error)
            }
         } catch (error) {
            console.error(error)
         } finally {
            setLoading(false)
         }
      }
   }
   const handleImageRemove = async (fileName: string, e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault()
      setLoading(true)
      try {
         const res = await fetch(`/api/avatar/delete`, {
            method: "DELETE",
            body: JSON.stringify({
               fileName: fileName,
            }),
         })
      } catch (error) {
         console.error(error)
      } finally {
         setLoading(false)
      }
      setPrevImage("")

   }
   return (
      <Form {...form}>
         <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
               control={form.control}
               name="name"
               render={({ field }) => (
                  <FormItem>
                     <FormLabel>Name</FormLabel>
                     <FormControl>
                        <Input placeholder="John Doe" {...field} />
                     </FormControl>
                     <FormMessage />
                  </FormItem>
               )}
            />
            <FormField
               control={form.control}
               name="email"
               render={({ field }) => (
                  <FormItem>
                     <FormLabel>Email</FormLabel>
                     <FormControl>
                        <Input placeholder="m@example.com" {...field} />
                     </FormControl>
                     <FormMessage />
                  </FormItem>
               )}
            />
            <FormField
               control={form.control}
               name="password"
               render={({ field }) => (
                  <FormItem>
                     <FormLabel>Password</FormLabel>
                     <FormControl>
                        <Input type="password" placeholder="********" {...field} />
                     </FormControl>
                     <FormMessage />
                  </FormItem>
               )}
            />
            <FormField
               control={form.control}
               name="image"
               render={({ field }) => (
                  <FormItem>
                     <FormLabel>Avatar (Optional)</FormLabel>
                     <FormControl>
                        <Input type="file"   {...field} accept="image/*" onChange={handleImageSelect} /> 
                     </FormControl>
                     <FormMessage />
                  </FormItem>
               )}
               
            />
            {prevImage &&
               <div className="flex items-center gap-2">
                  <Image src={prevImage} alt="Avatar" width={50} height={50} />
                  <Button variant="outline" size="icon" onClick={(e) => handleImageRemove(prevImage, e)}>
                     <XIcon className="h-4 w-4" />
                  </Button>
               </div>
            }
  
            <Button type="submit" className="w-full" disabled={loading}>
               {loading ? <Loader2Icon className="animate-spin" /> : "Register"}
            </Button>
         </form>
      </Form>
   )
}