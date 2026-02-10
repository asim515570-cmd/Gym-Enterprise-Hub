import { Link } from "wouter";
import { Dumbbell, Facebook, Instagram, Twitter, MapPin, Phone, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-black border-t border-white/10 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
             <Link href="/">
              <a className="flex items-center gap-2 group">
                <Dumbbell className="h-8 w-8 text-primary" />
                <span className="font-heading font-bold text-2xl tracking-tighter text-white">
                  IRON<span className="text-primary">FORGE</span>
                </span>
              </a>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Forging elite athletes since 2010. We provide the equipment, the expertise, and the environment you need to crush your goals.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-bold text-lg mb-6 text-white">Quick Links</h4>
            <ul className="space-y-3">
              {['Home', 'About', 'Services', 'Schedule', 'Pricing'].map((item) => (
                <li key={item}>
                  <Link href={`/${item.toLowerCase() === 'home' ? '' : item.toLowerCase()}`}>
                    <a className="text-muted-foreground hover:text-primary transition-colors text-sm uppercase tracking-wide">
                      {item}
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-heading font-bold text-lg mb-6 text-white">Contact Us</h4>
            <ul className="space-y-4 text-muted-foreground text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <span>123 Iron Street, Muscle District<br />New York, NY 10001</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary shrink-0" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary shrink-0" />
                <span>info@ironforge.gym</span>
              </li>
            </ul>
          </div>

          {/* Social / Hours */}
          <div>
            <h4 className="font-heading font-bold text-lg mb-6 text-white">Opening Hours</h4>
            <ul className="space-y-2 text-muted-foreground text-sm mb-6">
              <li className="flex justify-between">
                <span>Mon - Fri</span>
                <span className="text-white font-bold">24 Hours</span>
              </li>
              <li className="flex justify-between">
                <span>Saturday</span>
                <span className="text-white font-bold">6am - 10pm</span>
              </li>
              <li className="flex justify-between">
                <span>Sunday</span>
                <span className="text-white font-bold">6am - 8pm</span>
              </li>
            </ul>
            <div className="flex gap-4">
              <a href="#" className="h-10 w-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="h-10 w-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="h-10 w-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} IronForge Gym. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
