export interface User {
   id: string;
   name: string;
   email: string;
   emailVerified: boolean;
   role?: "admin" | "user" | "guest"; 
   createdAt: Date;
   updatedAt: Date;
   image?: string | null | undefined;
}

