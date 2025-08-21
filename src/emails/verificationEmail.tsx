// emails/VerificationEmail.tsx
import * as React from "react";
import { Html, Head, Preview, Body, Container, Text, Button } from "@react-email/components";

export default function VerificationEmail({ url }: { url: string }) {
  return (
    <Html>
      <Head />
      <Preview>Verify your email address</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ margin: "20px auto", padding: "20px", backgroundColor: "#fff", borderRadius: "8px" }}>
          <Text style={{ fontSize: "18px", fontWeight: "bold" }}>Email Verification</Text>
          <Text>Click the button below to verify your email address:</Text>
          <Button
            href={url}
            style={{
              backgroundColor: "#0070f3",
              color: "#fff",
              padding: "12px 20px",
              borderRadius: "6px",
              textDecoration: "none",
              display: "inline-block",
              marginTop: "12px",
            }}
          >
            Verify Email
          </Button>
          <Text>If you didn’t request this, you can ignore this email.</Text>
        </Container>
      </Body>
    </Html>
  );
}
