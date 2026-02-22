import { Link, useLocation } from "wouter";
import { Dumbbell, Menu, X, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";

export default function Navbar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const { totalItems } = useCart();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/services", label: "Services" },
    { href: "/schedule", label: "Schedule" },
    { href: "/trainers", label: "Trainers" },
    { href: "/pricing", label: "Pricing" },
    { href: "/shop", label: "Shop" },
    { href: "/inquiry", label: "Inquiry" },
    { href: "/contact", label: "Contact" },
    { href: "/ai-agent", label: "AI Agent" },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-b border-gray-200">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Dumbbell className="h-8 w-8 text-primary transition-transform group-hover:rotate-[-15deg]" />
          <span className="font-heading font-bold text-2xl tracking-tighter text-gray-900">
            ELITE <span className="text-primary">POWER GYM</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <div className="flex gap-6">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className={`text-sm font-medium tracking-wider hover:text-primary transition-colors ${
                location === link.href ? "text-primary" : "text-gray-700"
              }`}>
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex gap-3 items-center">
            <Link href="/checkout" className="relative" data-testid="link-cart">
              <Button variant="ghost" size="icon" className="rounded-lg relative">
                <ShoppingCart className="h-5 w-5 text-gray-700" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center" data-testid="badge-cart-count">
                    {totalItems}
                  </span>
                )}
              </Button>
            </Link>
            {user ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="font-bold tracking-wider rounded-lg">
                    Dashboard
                  </Button>
                </Link>
                {user.role === "admin" && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className="font-bold tracking-wider rounded-lg text-purple-600">
                      Admin
                    </Button>
                  </Link>
                )}
                <Button size="sm" className="font-bold tracking-wider rounded-lg" onClick={() => logout()}>
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="font-bold tracking-wider rounded-lg">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="font-bold tracking-wider rounded-lg">
                    Join Now
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="md:hidden flex items-center gap-2">
          <Link href="/checkout" className="relative" data-testid="link-cart-mobile">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5 text-gray-700" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Button>
          </Link>
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6 text-gray-700" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] border-l border-gray-200 bg-white">
              <div className="flex flex-col gap-8 mt-10">
                <div className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link key={link.href} href={link.href} className={`text-xl font-heading font-bold hover:text-primary transition-colors ${
                      location === link.href ? "text-primary" : "text-gray-700"
                    }`} onClick={() => setIsOpen(false)}>
                      {link.label}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-col gap-4 mt-4 border-t border-gray-200 pt-8">
                  {user ? (
                    <>
                      <Link href="/dashboard">
                        <Button variant="outline" className="w-full font-bold tracking-wider rounded-lg" onClick={() => setIsOpen(false)}>
                          Dashboard
                        </Button>
                      </Link>
                      {user.role === "admin" && (
                        <Link href="/admin">
                          <Button variant="outline" className="w-full font-bold tracking-wider rounded-lg text-purple-600" onClick={() => setIsOpen(false)}>
                            Admin
                          </Button>
                        </Link>
                      )}
                      <Button className="w-full font-bold tracking-wider rounded-lg" onClick={() => { logout(); setIsOpen(false); }}>
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Link href="/login">
                        <Button variant="outline" className="w-full font-bold tracking-wider rounded-lg" onClick={() => setIsOpen(false)}>
                          Login
                        </Button>
                      </Link>
                      <Link href="/register">
                        <Button className="w-full font-bold tracking-wider rounded-lg" onClick={() => setIsOpen(false)}>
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
