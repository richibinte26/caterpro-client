import Link from "next/link";
import { Suspense } from "react";
import GoogleButton from "@/components/forms/GoogleButton";
import LoginForm from "@/components/forms/LoginForm";

export const metadata = { title: "Log in" };

async function OAuthError({ searchParams }) {
  const { error } = await searchParams;
  if (!error) return null;

  return (
    <p role="alert" className="text-sm text-destructive">
      Google sign-in didn’t complete. Try again or use your email and password.
    </p>
  );
}

export default function LoginPage({ searchParams }) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-primary">Log in</h1>
      <Suspense fallback={null}>
        <OAuthError searchParams={searchParams} />
      </Suspense>
      <LoginForm />
      <GoogleButton />
      <p className="text-sm">
        New here? <Link href="/register" className="font-medium text-primary underline">Create an account</Link>
      </p>
    </div>
  );
}