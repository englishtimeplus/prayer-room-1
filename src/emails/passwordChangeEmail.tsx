// emails/passwordChangeEmail.tsx
import * as React from "react";
import { Html, Head, Preview, Body, Container, Text, Button } from "@react-email/components";

export default function PasswordChangeEmail({ username, timestamp }: { username: string; timestamp: string }) {
  return (
    <Html>
      <Head />
      <Preview>Your password has been changed</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ margin: "20px auto", padding: "20px", backgroundColor: "#fff", borderRadius: "8px" }}>
          <Text style={{ fontSize: "24px", fontWeight: "bold", color: "#059669" }}>✅ Password Changed</Text>
          <Text style={{ fontSize: "18px", fontWeight: "bold" }}>Hello {username},</Text>
          <Text>Your password was successfully changed on {timestamp}.</Text>
          <Text>If you made this change, you can safely ignore this email.</Text>
          <Text style={{ fontSize: "16px", fontWeight: "bold", color: "#dc2626" }}>
            If you didn't change your password:
          </Text>
          <Text>• Your account may have been compromised</Text>
          <Text>• Please reset your password immediately</Text>
          <Text>• Contact our support team</Text>
          <Button
            href={`${process.env.NEXT_PUBLIC_APP_URL}/reset-password`}
            style={{
              backgroundColor: "#dc2626",
              color: "#fff",
              padding: "12px 20px",
              borderRadius: "6px",
              textDecoration: "none",
              display: "inline-block",
              marginTop: "16px",
              marginBottom: "16px",
            }}
          >
            Reset Password Now
          </Button>
          <Text>For your security, we recommend using a strong, unique password.</Text>
          <Text>Best regards,<br />The Team</Text>
        </Container>
      </Body>
    </Html>
  );
}
