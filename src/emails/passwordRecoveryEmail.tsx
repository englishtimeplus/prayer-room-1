// emails/passwordRecoveryEmail.tsx
import * as React from "react";
import { Html, Head, Preview, Body, Container, Text, Button } from "@react-email/components";

export default function PasswordRecoveryEmail({ url }: { url: string }) {
  return (
    <Html>
      <Head />
      <Preview>Reset your password</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ margin: "20px auto", padding: "20px", backgroundColor: "#fff", borderRadius: "8px" }}>
          <Text style={{ fontSize: "24px", fontWeight: "bold", color: "#dc2626" }}>🔐 Password Recovery</Text>
          <Text style={{ fontSize: "18px", fontWeight: "bold" }}>Hello,</Text>
          <Text>We received a request to reset your password. Click the button below to create a new password:</Text>
          <Button
            href={url}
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
            Reset Password
          </Button>
          <Text style={{ fontSize: "14px", color: "#6b7280" }}>
            This link will expire in 1 hour for security reasons.
          </Text>
          <Text>If you didn't request this password reset, please ignore this email. Your password will remain unchanged.</Text>
          <Text>For security, if you have concerns, please contact our support team immediately.</Text>
          <Text>Best regards,<br />The Team</Text>
        </Container>
      </Body>
    </Html>
  );
}
