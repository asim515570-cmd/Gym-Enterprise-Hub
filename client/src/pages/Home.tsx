import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SERVICES, TRAINERS } from "@/lib/data";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent z-10" />
          <img 
            src="/images/hero-gym.jpg" 
            alt="Gym Background" 
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="container mx-auto px-4 relative z-20 pt-20">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <h2 className="text-primary font-bold tracking-widest uppercase mb-4 text-lg">
              Welcome to the Iron Paradise
            </h2>
            <h1 className="text-6xl md:text-8xl font-heading font-bold text-white leading-none mb-6">
              FORGE YOUR <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-600">
                LEGACY
              </span>
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-xl leading-relaxed">
              Where weakness leaves the body. Join the elite community dedicated to pushing limits and breaking barriers.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/register">
                <Button size="lg" className="h-14 px-8 text-lg uppercase font-bold tracking-wider clip-diagonal">
                  Start Your Journey
                </Button>
              </Link>
              <Link href="/services">
                <Button variant="outline" size="lg" className="h-14 px-8 text-lg uppercase font-bold tracking-wider hover:bg-white/10">
                  Explore Programs
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-primary py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-black/10">
            {[
              { label: "Members", value: "2000+" },
              { label: "Machines", value: "500+" },
              { label: "Classes/Week", value: "150+" },
              { label: "Trainers", value: "45+" },
            ].map((stat, idx) => (
              <div key={idx} className="flex flex-col">
                <span className="text-4xl md:text-5xl font-heading font-bold text-white mb-2">{stat.value}</span>
                <span className="text-black/70 font-bold uppercase tracking-wide text-sm">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-primary font-bold tracking-widest uppercase mb-4">Our Expertise</h2>
            <h3 className="text-4xl md:text-5xl font-heading font-bold text-white">PUSH YOUR LIMITS</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {SERVICES.slice(0, 3).map((service, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group relative p-8 border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <service.icon className="w-24 h-24" />
                </div>
                <service.icon className="w-12 h-12 text-primary mb-6" />
                <h4 className="text-2xl font-heading font-bold text-white mb-4">{service.title}</h4>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  {service.description}
                </p>
                <Link href="/services">
                  <a className="inline-flex items-center text-primary font-bold uppercase tracking-wide hover:gap-2 transition-all">
                    Learn More <ArrowRight className="w-4 h-4 ml-1" />
                  </a>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 bg-black relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="absolute -inset-4 border-2 border-primary/30 translate-x-4 translate-y-4" />
              <img 
                src="/images/trainer_1.jpg" 
                alt="Trainer" 
                className="relative w-full aspect-[4/5] object-cover grayscale contrast-125" 
              />
            </div>
            <div>
              <h2 className="text-primary font-bold tracking-widest uppercase mb-4">About IronForge</h2>
              <h3 className="text-4xl md:text-5xl font-heading font-bold text-white mb-6">
                BUILT FOR THE <br />DEDICATED
              </h3>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                IronForge isn't just a gym. It's a sanctuary for those who refuse to settle. We provide the highest quality equipment, the most knowledgeable staff, and an atmosphere that demands your best effort.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  "Elite Hammer Strength Equipment",
                  "Certified Nutrition Specialists",
                  "Recovery & Sauna Zone",
                  "Dedicated Powerlifting Area"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-white">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/about">
                <Button className="h-12 px-8 uppercase font-bold tracking-wider clip-diagonal">
                  Our Story
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative bg-zinc-900 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/class-group.jpg')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-5xl md:text-7xl font-heading font-bold text-white mb-6">
            ARE YOU READY TO <span className="text-primary">TRANSFORM?</span>
          </h2>
          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
            Stop waiting for tomorrow. Your future self is built today. Join IronForge now and get your first week free.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="h-16 px-10 text-xl uppercase font-bold tracking-wider clip-diagonal">
                Join Now - Start Free
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
