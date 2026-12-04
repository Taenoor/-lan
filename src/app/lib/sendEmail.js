import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({ to, subject, html, text }) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is missing.");
  }

  if (!to) {
    throw new Error("Email recipient is required.");
  }

  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "Élan <onboarding@resend.dev>",
    to,
    subject,
    html,
    text,
  });

  if (error) {
    console.error("Email sending failed:", error);
    throw new Error(error.message || "Failed to send email.");
  }

  return data;
}