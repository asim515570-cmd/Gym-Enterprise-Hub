import { useState } from "react";
import { motion } from "framer-motion";
import { SERVICES } from "@/lib/data";
import { Button } from "@/components/ui/button";
import InquiryModal from "@/components/InquiryModal";

export default function Services() {
  const [selectedService, setSelectedService] = useState<string | null>(null);

  return (
    <div className="pt-20">
      <div className="bg-gray-50 py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-gray-900 mb-6">Our Services</h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            World-class facilities designed for every style of training.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SERVICES.map((service, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white border border-gray-200 rounded-xl shadow-md p-8 group hover:shadow-lg hover:-translate-y-1 transition-all"
            >
              <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-8 group-hover:bg-primary group-hover:text-white transition-colors">
                <service.icon className="h-8 w-8 text-primary group-hover:text-white" />
              </div>
              <h3 className="text-2xl font-heading font-bold text-gray-900 mb-4">{service.title}</h3>
              <p className="text-gray-500 leading-relaxed mb-8">
                {service.description}
              </p>
              <ul className="space-y-2 mb-8 border-t border-gray-200 pt-6">
                {[1, 2, 3].map((i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-500">
                    <div className="h-1.5 w-1.5 bg-primary rounded-full" />
                    Feature detail placeholder {i}
                  </li>
                ))}
              </ul>
              <Button
                variant="outline"
                className="w-full font-bold tracking-wider rounded-lg"
                onClick={() => setSelectedService(service.title)}
                data-testid={`button-inquire-${service.title.toLowerCase().replace(/\s+/g, '-')}`}
              >
                Inquire Now
              </Button>
            </motion.div>
          ))}
        </div>
      </div>

      <InquiryModal
        isOpen={selectedService !== null}
        onClose={() => setSelectedService(null)}
        serviceName={selectedService || ""}
      />
    </div>
  );
}
