import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

export default function Pricing() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: plans, isLoading } = useQuery({
    queryKey: ["plans"],
    queryFn: () => fetch("/api/plans", { credentials: "include" }).then(r => r.json()),
  });

  const subscribeMutation = useMutation({
    mutationFn: async (planId: number) => {
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ planId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({ message: "Subscription failed" }));
        throw new Error(data.message || "Subscription failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      toast({ title: "Subscription Activated", description: "Your membership is now active!" });
      setLocation("/dashboard");
    },
    onError: (err: any) => {
      toast({ title: "Subscription Failed", description: err.message, variant: "destructive" });
    },
  });

  const handleSelectPlan = (planId: number) => {
    if (!user) {
      setLocation("/login");
      return;
    }
    subscribeMutation.mutate(planId);
  };

  return (
    <div className="pt-20">
      <div className="bg-gray-50 py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-gray-900 mb-6">Membership Plans</h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            No hidden fees. No contracts. Just results.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-24">
        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[1, 2, 3].map(i => (
              <div key={i} className="p-8 border border-gray-200 bg-white rounded-xl shadow-lg">
                <div className="h-6 w-32 animate-pulse bg-gray-200 rounded mb-4" />
                <div className="h-12 w-24 animate-pulse bg-gray-200 rounded mb-8" />
                <div className="space-y-3">
                  {[1, 2, 3, 4].map(j => (
                    <div key={j} className="h-4 w-full animate-pulse bg-gray-200 rounded" />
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
                data-testid={`card-plan-${plan.id}`}
                className={`relative flex flex-col p-8 rounded-xl ${
                  plan.popular 
                    ? "border-2 border-primary bg-white scale-105 shadow-xl shadow-primary/10 z-10" 
                    : "border border-gray-200 bg-white shadow-lg"
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white px-4 py-1 text-sm font-bold tracking-wider rounded-full">
                    Most Popular
                  </div>
                )}
                
                <h3 className="text-2xl font-heading font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-4xl font-bold text-primary">$</span>
                  <span className="text-6xl font-heading font-bold text-gray-900">{parseFloat(plan.price).toFixed(0)}</span>
                  <span className="text-gray-500 text-sm">per month</span>
                </div>

                <ul className="space-y-4 mb-12 flex-1">
                  {plan.features.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-3 text-gray-600">
                      <Check className="h-5 w-5 text-primary shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button 
                  data-testid={`button-select-plan-${plan.id}`}
                  variant={plan.popular ? "default" : "outline"} 
                  className="w-full h-12 font-bold tracking-wider rounded-lg"
                  onClick={() => handleSelectPlan(plan.id)}
                  disabled={subscribeMutation.isPending}
                >
                  {subscribeMutation.isPending ? "Processing..." : "Select Plan"}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
