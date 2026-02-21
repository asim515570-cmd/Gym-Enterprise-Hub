import { Link, useLocation } from "wouter";
import { Dumbbell, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";

export default function Navbar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/services", label: "Services" },
    { href: "/schedule", label: "Schedule" },
    { href: "/trainers", label: "Trainers" },
    { href: "/pricing", label: "Pricing" },
    { href: "/shop", label: "Shop" },
    { href: "/contact", label: "Contact" },
    { href: "/ai-agent", label: "AI Agent" },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-white/10">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/">
          <a className="flex items-center gap-2 group">
            <Dumbbell className="h-8 w-8 text-primary transition-transform group-hover:rotate-[-15deg]" />
            <span className="font-heading font-bold text-2xl tracking-tighter">
              IRON<span className="text-primary">FORGE</span>
            </span>
          </a>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <div className="flex gap-6">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <a className={`text-sm font-medium uppercase tracking-wider hover:text-primary transition-colors ${
                  location === link.href ? "text-primary" : "text-muted-foreground"
                }`}>
                  {link.label}
                </a>
              </Link>
            ))}
          </div>
          <div className="flex gap-4">
            {user ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="uppercase font-bold tracking-wider">
                    Dashboard
                  </Button>
                </Link>
                <Button size="sm" className="uppercase font-bold tracking-wider" onClick={() => logout()}>
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="uppercase font-bold tracking-wider">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="uppercase font-bold tracking-wider">
                    Join Now
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="md:hidden">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] border-l-white/10 bg-background">
              <div className="flex flex-col gap-8 mt-10">
                <div className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link key={link.href} href={link.href}>
                      <a 
                        className={`text-xl font-heading font-bold uppercase hover:text-primary transition-colors ${
                          location === link.href ? "text-primary" : "text-muted-foreground"
                        }`}
                        onClick={() => setIsOpen(false)}
                      >
                        {link.label}
                      </a>
                    </Link>
                  ))}
                </div>
                <div className="flex flex-col gap-4 mt-4 border-t border-white/10 pt-8">
                  {user ? (
                    <>
                      <Link href="/dashboard">
                        <Button variant="outline" className="w-full uppercase font-bold tracking-wider" onClick={() => setIsOpen(false)}>
                          Dashboard
                        </Button>
                      </Link>
                      <Button className="w-full uppercase font-bold tracking-wider" onClick={() => { logout(); setIsOpen(false); }}>
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Link href="/login">
                        <Button variant="outline" className="w-full uppercase font-bold tracking-wider" onClick={() => setIsOpen(false)}>
                          Login
                        </Button>
                      </Link>
                      <Link href="/register">
                        <Button className="w-full uppercase font-bold tracking-wider" onClick={() => setIsOpen(false)}>
                          Join Now
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
