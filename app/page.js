import HealthStatus from "@/components/shared/HealthStatus";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center gap-6 px-6">
      <h1 className="text-4xl font-semibold text-primary sm:text-5xl">CaterPro</h1>
      <p className="text-lg">Great food for every occasion.</p>
      <div className="flex flex-wrap gap-3">
        <Button>Explore Catering Services</Button>
        <Button variant="secondary">Become a Catering Partner</Button>
      </div>
      <HealthStatus />
    </main>
  );
}