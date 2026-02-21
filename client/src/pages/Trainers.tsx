import { Instagram, Twitter, Linkedin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function Trainers() {
  const { data: trainers, isLoading } = useQuery({
    queryKey: ["trainers"],
    queryFn: () => fetch("/api/trainers", { credentials: "include" }).then(r => r.json()),
  });

  return (
    <div className="pt-20">
       <div className="bg-zinc-900 py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-white mb-6">ELITE COACHES</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Expert guidance to help you smash your goals.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-24">
        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-12">
            {[1, 2, 3].map(i => (
              <div key={i}>
                <div className="aspect-[3/4] animate-pulse bg-zinc-800 mb-6" />
                <div className="text-center space-y-2">
                  <div className="h-6 w-48 animate-pulse bg-zinc-800 mx-auto" />
                  <div className="h-4 w-32 animate-pulse bg-zinc-800 mx-auto" />
                  <div className="h-4 w-64 animate-pulse bg-zinc-800 mx-auto" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-12">
            {trainers?.map((trainer: any) => (
              <div key={trainer.id} className="group">
                <div className="relative overflow-hidden mb-6 aspect-[3/4]">
                  <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity z-10" />
                  <img 
                    src={trainer.image} 
                    alt={trainer.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 transform group-hover:scale-105"
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/80 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-20">
                    <div className="flex justify-center gap-4">
                      <a href="#" className="text-white hover:text-primary"><Instagram /></a>
                      <a href="#" className="text-white hover:text-primary"><Twitter /></a>
                      <a href="#" className="text-white hover:text-primary"><Linkedin /></a>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-heading font-bold text-white mb-1">{trainer.name}</h3>
                  <p className="text-primary font-bold uppercase text-sm tracking-wider mb-4">{trainer.role}</p>
                  <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
                    {trainer.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
