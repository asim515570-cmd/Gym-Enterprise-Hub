import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SERVICES, TRAINERS } from "@/lib/data";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative h-screen flex items-center">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/70 to-white/30 z-10" />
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
            <h2 className="text-primary font-bold tracking-widest mb-4 text-lg">
              Welcome to Elite Power Gym
            </h2>
            <h1 className="text-6xl md:text-8xl font-heading font-bold text-gray-900 leading-none mb-6">
              TRANSFORM YOUR <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
                BODY
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-xl leading-relaxed">
              Where weakness leaves the body. Join the elite community dedicated to pushing limits and breaking barriers.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/register">
                <Button size="lg" className="h-14 px-8 text-lg font-bold tracking-wider rounded-xl">
                  Start Your Journey
                </Button>
              </Link>
              <Link href="/services">
                <Button variant="outline" size="lg" className="h-14 px-8 text-lg font-bold tracking-wider rounded-xl hover:bg-gray-100">
                  Explore Programs
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="bg-primary py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-white/20">
            {[
              { label: "Members", value: "2000+" },
              { label: "Machines", value: "500+" },
              { label: "Classes/Week", value: "150+" },
              { label: "Trainers", value: "45+" },
            ].map((stat, idx) => (
              <div key={idx} className="flex flex-col">
                <span className="text-4xl md:text-5xl font-heading font-bold text-white mb-2">{stat.value}</span>
                <span className="text-white/70 font-bold tracking-wide text-sm">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-primary font-bold tracking-widest mb-4">Our Expertise</h2>
            <h3 className="text-4xl md:text-5xl font-heading font-bold text-gray-900">Push Your Limits</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {SERVICES.slice(0, 3).map((service, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group relative p-8 bg-white border border-gray-200 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-1 transition-all"
              >
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <service.icon className="w-24 h-24" />
                </div>
                <service.icon className="w-12 h-12 text-primary mb-6" />
                <h4 className="text-2xl font-heading font-bold text-gray-900 mb-4">{service.title}</h4>
                <p className="text-gray-500 leading-relaxed mb-6">
                  {service.description}
                </p>
                <Link href="/services" className="inline-flex items-center text-primary font-bold tracking-wide hover:gap-2 transition-all">
                  Learn More <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-gray-50 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="absolute -inset-4 border-2 border-primary/20 rounded-xl translate-x-4 translate-y-4" />
              <img 
                src="/images/trainer_1.jpg" 
                alt="Trainer" 
                className="relative w-full aspect-[4/5] object-cover rounded-xl" 
              />
            </div>
            <div>
              <h2 className="text-primary font-bold tracking-widest mb-4">About Elite Power Gym</h2>
              <h3 className="text-4xl md:text-5xl font-heading font-bold text-gray-900 mb-6">
                Built for the Dedicated
              </h3>
              <p className="text-lg text-gray-500 mb-6 leading-relaxed">
                Elite Power Gym isn't just a gym. It's a sanctuary for those who refuse to settle. We provide the highest quality equipment, the most knowledgeable staff, and an atmosphere that demands your best effort.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  "Elite Hammer Strength Equipment",
                  "Certified Nutrition Specialists",
                  "Recovery & Sauna Zone",
                  "Dedicated Powerlifting Area"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-gray-900">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/about">
                <Button className="h-12 px-8 font-bold tracking-wider rounded-xl">
                  Our Story
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-32 relative bg-primary overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/class-group.jpg')] bg-cover bg-center opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-primary/60" />
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-5xl md:text-7xl font-heading font-bold text-white mb-6">
            Are You Ready to <span className="text-white/90">Transform?</span>
          </h2>
          <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
            Stop waiting for tomorrow. Your future self is built today. Join Elite Power Gym now and get your first week free.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="h-16 px-10 text-xl font-bold tracking-wider rounded-xl bg-white text-primary hover:bg-gray-100">
                Join Now - Start Free
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
