import AuthStatus from "@/components/shared/AuthStatus";
import HealthStatus from "@/components/shared/HealthStatus";
import Logo from "@/components/shared/Logo";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center gap-6 px-6">
      <Logo />
      <h1 className="text-4xl font-semibold text-primary">Great food for every occasion.</h1>
      <AuthStatus />
      <HealthStatus />
    </main>
  );
}