import Link from "next/link";
import { FaFacebook, FaInstagram, FaXTwitter } from "react-icons/fa6";
import Logo from "@/components/shared/Logo";
import Newsletter from "./Newsletter";

const links = [["Home", "/"], ["Services", "/packages"], ["About Us", "/about"], ["Contact", "/contact"], ["Become a Catering Partner", "/contact"]];
const socials = [["Facebook", "https://facebook.com", FaFacebook], ["Instagram", "https://instagram.com", FaInstagram], ["X", "https://x.com", FaXTwitter]];

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo className="text-primary-foreground" />
          <p>Catering packages for weddings, offices and family gatherings.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2">
          {links.map(([label, href]) => <Link key={label} href={href} className="hover:underline">{label}</Link>)}
        </nav>
        <div className="space-y-2">
          <p>hello@caterpro.example</p>
          <p>+880 1700-000000</p>
          <p>Dhaka, Bangladesh</p>
          <div className="flex gap-4 pt-2">
            {socials.map(([label, href, Icon]) => (
              <a key={label} href={href} aria-label={label} target="_blank" rel="noreferrer" className="hover:text-accent">
                <Icon className="size-5" />
              </a>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <h2 className="text-lg">Newsletter</h2>
          <Newsletter />
        </div>
      </div>
      <p className="border-t border-white/20 py-4 text-center text-sm">© 2026 CaterPro. All rights reserved.</p>
    </footer>
  );
}