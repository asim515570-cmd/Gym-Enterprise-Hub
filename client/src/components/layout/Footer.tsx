import { Link } from "wouter";
import { Dumbbell, Facebook, Instagram, Twitter, MapPin, Phone, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 group">
              <Dumbbell className="h-8 w-8 text-primary" />
              <span className="font-heading font-bold text-2xl tracking-tighter text-gray-900">
                ELITE <span className="text-primary">POWER GYM</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed">
              Transforming lives through fitness since 2010. We provide premium facilities, expert trainers, and personalized programs to help you reach your goals.
            </p>
          </div>

          <div>
            <h4 className="font-heading font-bold text-lg mb-6 text-gray-900">Quick Links</h4>
            <ul className="space-y-3">
              {['Home', 'About', 'Services', 'Schedule', 'Pricing'].map((item) => (
                <li key={item}>
                  <Link href={`/${item.toLowerCase() === 'home' ? '' : item.toLowerCase()}`} className="text-gray-500 hover:text-primary transition-colors text-sm tracking-wide">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-lg mb-6 text-gray-900">Contact Us</h4>
            <ul className="space-y-4 text-gray-500 text-sm">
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
                <span>info@elitepowergym.com</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-lg mb-6 text-gray-900">Opening Hours</h4>
            <ul className="space-y-2 text-gray-500 text-sm mb-6">
              <li className="flex justify-between">
                <span>Mon - Fri</span>
                <span className="text-gray-900 font-bold">24 Hours</span>
              </li>
              <li className="flex justify-between">
                <span>Saturday</span>
                <span className="text-gray-900 font-bold">6am - 10pm</span>
              </li>
              <li className="flex justify-between">
                <span>Sunday</span>
                <span className="text-gray-900 font-bold">6am - 8pm</span>
              </li>
            </ul>
            <div className="flex gap-4">
              <a href="#" className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-primary hover:text-white transition-colors text-gray-600">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-primary hover:text-white transition-colors text-gray-600">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-primary hover:text-white transition-colors text-gray-600">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-8 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Elite Power Gym. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
