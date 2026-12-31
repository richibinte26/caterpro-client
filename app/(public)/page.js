import { BadgeDollarSign, CalendarCheck, CircleCheck, ClipboardList, CreditCard, Package, PartyPopper, Search, ShieldCheck } from "lucide-react";
import Link from "next/link";
import Categories from "@/components/home/Categories";
import FeaturedPackages from "@/components/home/FeaturedPackages";
import Reveal from "@/components/home/Reveal";
import { buttonVariants } from "@/components/ui/button";
import Testimonials from "@/components/home/Testimonials";

const steps = [
  [Search, "Explore catering packages"],
  [ClipboardList, "Submit your event requirements"],
  [CircleCheck, "Confirm your quotation"],
  [PartyPopper, "Enjoy your event"],
];
const benefits = [
  [ShieldCheck, "Verified Catering Partners", "Caterers are added by our admin."],
  [Package, "Flexible Catering Packages", "Choose a menu that suits your event."],
  [BadgeDollarSign, "Transparent Pricing", "A fixed price per person."],
  [CalendarCheck, "Easy Booking Management", "Follow each stage from your dashboard."],
  [CreditCard, "Secure Online Payments", "Pay by card after the event."],
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl space-y-20 px-4 py-10">
      <section className="grid items-center gap-8 lg:grid-cols-2">
        <div className="space-y-5">
          <h1 className="text-4xl font-semibold text-primary sm:text-5xl">Great food for every occasion.</h1>
          <p className="text-lg">Compare catering packages, see every dish, and book for your wedding, office or family event.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/packages" className={buttonVariants()}>Explore Catering Services</Link>
            <Link href="/contact" className={buttonVariants({ variant: "secondary" })}>Become a Catering Partner</Link>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero.jpg" alt="Catered food served at an event" className="aspect-[4/3] w-full rounded-2xl object-cover" />
      </section>

      <Reveal><FeaturedPackages /></Reveal>

      <Reveal>
        <section className="space-y-6">
          <h2 className="text-3xl text-primary">How CaterPro works</h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([Icon, title], index) => (
              <li key={title} className="space-y-2 rounded-xl border bg-card p-4">
                <Icon aria-hidden="true" className="size-8 text-primary" />
                <p className="text-sm text-muted-foreground">Step {index + 1}</p>
                <h3 className="text-lg">{title}</h3>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      <Reveal><Categories /></Reveal>
      <Testimonials />

      <Reveal>
        <section className="space-y-6">
          <h2 className="text-3xl text-primary">Why choose CaterPro?</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {benefits.map(([Icon, title, text]) => (
              <li key={title} className="space-y-2 rounded-xl border bg-card p-4">
                <Icon aria-hidden="true" className="size-7 text-primary" />
                <h3 className="text-lg">{title}</h3>
                <p className="text-sm">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </Reveal>

      <Reveal>
        <section className="space-y-4 rounded-2xl bg-primary p-8 text-center text-primary-foreground">
          <h2 className="text-3xl">Run a catering business?</h2>
          <p>Publish your packages and manage bookings in one place.</p>
          <Link href="/contact" className={buttonVariants({ variant: "secondary" })}>Join as a partner</Link>
        </section>
      </Reveal>
    </main>
  );
}