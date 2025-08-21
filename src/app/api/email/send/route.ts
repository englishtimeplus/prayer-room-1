import { NextResponse } from "next/server";
import { Resend } from "resend";
import VerificationEmail from "@/emails/verificationEmail";
import SignupEmail from "@/emails/signupEmail";
import PasswordRecoveryEmail from "@/emails/passwordRecoveryEmail";
import PasswordChangeEmail from "@/emails/passwordChangeEmail";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { email, type, name, url, timestamp } = await req.json();

    if (!email || !type) {
      return NextResponse.json({ error: "Email and type are required" }, { status: 400 });
    }

    let emailContent;
    let subject;

    switch (type) {
      case "verification":
        const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify?email=${encodeURIComponent(email)}`;
        emailContent = VerificationEmail({ url: verificationUrl });
        subject = "Verify your email";
        break;
      
      case "signup":
        emailContent = SignupEmail({ username: name || "User" });
        subject = "Welcome to our community!";
        break;
      
      case "password-recovery":
        emailContent = PasswordRecoveryEmail({ url });
        subject = "Reset your password";
        break;
      
      case "password-change":
        emailContent = PasswordChangeEmail({ 
          username: name || "User", 
          timestamp: timestamp || new Date().toLocaleString() 
        });
        subject = "Your password has been changed";
        break;
      
      default:
        return NextResponse.json({ error: "Invalid email type" }, { status: 400 });
    }

    await resend.emails.send({
      from: "noreply@openchurch.one",
      to: email,
      subject,
      react: emailContent,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
