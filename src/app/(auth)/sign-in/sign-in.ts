import { authClient } from "@/lib/auth-client";

export const signInWithEmail = async (email: string, password: string) => {
  return await authClient.signIn.email({
    email,
    password,
    callbackURL: "/profile",
    rememberMe: false
  });
};

export const signInWithSocial = async (provider: string) => {
  return await authClient.signIn.social({
    provider,
    callbackURL: "/profile",
    errorCallbackURL: "/sign-in",
    newUserCallbackURL: "/profile",
    disableRedirect: false,
  });
};

export const signOut = async () => {
  return await authClient.signOut({
    callbackURL: "/"
  });
};