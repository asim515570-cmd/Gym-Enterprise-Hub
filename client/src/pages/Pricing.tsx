import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";

export default function Pricing() {
  const { data: plans, isLoading } = useQuery({
    queryKey: ["plans"],
    queryFn: () => fetch("/api/plans", { credentials: "include" }).then(r => r.json()),
  });

  return (
    <div className="pt-20">
      <div className="bg-zinc-900 py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-white mb-6">MEMBERSHIP PLANS</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            No hidden fees. No contracts. Just results.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-24">
        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[1, 2, 3].map(i => (
              <div key={i} className="p-8 border border-white/10 bg-black">
                <div className="h-6 w-32 animate-pulse bg-zinc-800 mb-4" />
                <div className="h-12 w-24 animate-pulse bg-zinc-800 mb-8" />
                <div className="space-y-3">
                  {[1, 2, 3, 4].map(j => (
                    <div key={j} className="h-4 w-full animate-pulse bg-zinc-800" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans?.map((plan: any) => (
              <div 
                key={plan.id}
                className={`relative flex flex-col p-8 border ${
                  plan.popular 
                    ? "border-primary bg-zinc-900/50 scale-105 shadow-2xl shadow-primary/10 z-10" 
                    : "border-white/10 bg-black"
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white px-4 py-1 text-sm font-bold uppercase tracking-wider">
                    Most Popular
                  </div>
                )}
                
                <h3 className="text-2xl font-heading font-bold text-white mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-4xl font-bold text-primary">$</span>
                  <span className="text-6xl font-heading font-bold text-white">{parseFloat(plan.price).toFixed(0)}</span>
                  <span className="text-muted-foreground text-sm uppercase">/ Month</span>
                </div>

                <ul className="space-y-4 mb-12 flex-1">
                  {plan.features.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-3 text-gray-300">
                      <Check className="h-5 w-5 text-primary shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link href="/register">
                  <Button 
                    variant={plan.popular ? "default" : "outline"} 
                    className="w-full h-12 uppercase font-bold tracking-wider"
                  >
                    Select Plan
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
