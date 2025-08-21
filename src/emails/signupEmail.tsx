// emails/signupEmail.tsx
import * as React from "react";
import { Html, Head, Preview, Body, Container, Text, Button } from "@react-email/components";

export default function SignupEmail({ username }: { username: string }) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to our community!</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ margin: "20px auto", padding: "20px", backgroundColor: "#fff", borderRadius: "8px" }}>
          <Text style={{ fontSize: "24px", fontWeight: "bold", color: "#0070f3" }}>🎉 Welcome!</Text>
          <Text style={{ fontSize: "18px", fontWeight: "bold" }}>Hello {username},</Text>
          <Text>Thank you for joining our community! We're excited to have you on board.</Text>
          <Text>Your account has been successfully created and you can now:</Text>
          <Text>• Access all features of our platform</Text>
          <Text>• Connect with other members</Text>
          <Text>• Explore our services</Text>
          <Button
            href={`${process.env.NEXT_PUBLIC_APP_URL}/profile`}
            style={{
              backgroundColor: "#0070f3",
              color: "#fff",
              padding: "12px 20px",
              borderRadius: "6px",
              textDecoration: "none",
              display: "inline-block",
              marginTop: "16px",
              marginBottom: "16px",
            }}
          >
            Get Started
          </Button>
          <Text>If you have any questions, feel free to reach out to our support team.</Text>
          <Text>Best regards,<br />The Team</Text>
        </Container>
      </Body>
    </Html>
  );
}
