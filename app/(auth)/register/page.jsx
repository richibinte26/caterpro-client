import Link from "next/link";
import GoogleButton from "@/components/forms/GoogleButton";
import RegisterForm from "@/components/forms/RegisterForm";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-primary">Create your account</h1>
      <RegisterForm />
      <GoogleButton />
      <p className="text-sm">
        Already registered? <Link href="/login" className="font-medium text-primary underline">Log in</Link>
      </p>
    </div>
  );
}