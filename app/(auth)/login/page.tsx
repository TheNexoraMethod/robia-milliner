import type { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";
import AuthHeading from "@/components/auth/AuthHeading";
import { SITE_CONFIG } from "@/lib/content";

export const metadata: Metadata = { title: "Log in — Robia Milliner" };

const NOTICES: Record<string, string> = {
  link: "That login link has expired or was already used. Enter your email to get a fresh one.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <>
      <AuthHeading
        eyebrow="Student area"
        title="Welcome back"
        intro="Log in to watch your course videos and book your 1:1 session."
      />
      <LoginForm notice={error ? NOTICES[error] : undefined} />
      <p className="mt-10 text-center text-sm text-stone">
        Not a student yet? Join the course or book a private session from the main site.{" "}
        <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-wood underline underline-offset-4">
          Get in touch
        </a>
      </p>
    </>
  );
}
