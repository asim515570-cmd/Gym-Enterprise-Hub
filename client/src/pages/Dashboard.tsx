import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Activity, Calendar, CreditCard, User, LogOut, Calculator } from "lucide-react";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";

export default function Dashboard() {
  const { user, isLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [bmi, setBmi] = useState<number | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [user, isLoading, setLocation]);

  const calculateBMI = () => {
    if (weight && height) {
      const w = parseFloat(weight);
      const h = parseFloat(height) / 100;
      if (h > 0) {
        setBmi(w / (h * h));
      }
    }
  };

  if (isLoading) {
    return (
      <div className="pt-20 min-h-screen bg-zinc-950">
        <div className="container mx-auto px-4 py-8">
          <div className="h-10 w-64 animate-pulse bg-zinc-800 mb-8" />
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 animate-pulse bg-zinc-800" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="pt-20 min-h-screen bg-zinc-950">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-white">WELCOME, {user.name.toUpperCase()}</h1>
            <p className="text-muted-foreground">Here's your activity overview for this week.</p>
          </div>
          <Button variant="outline" className="gap-2" onClick={() => logout()}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-zinc-900 p-6 border border-white/5 rounded-none">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-10 w-10 bg-primary/20 flex items-center justify-center">
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-bold text-white uppercase tracking-wider">Visits This Month</h3>
            </div>
            <p className="text-4xl font-heading font-bold text-white">12</p>
            <p className="text-sm text-green-500 mt-2">+20% from last month</p>
          </div>

          <div className="bg-zinc-900 p-6 border border-white/5 rounded-none">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-10 w-10 bg-primary/20 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-bold text-white uppercase tracking-wider">Next Class</h3>
            </div>
            <p className="text-xl font-heading font-bold text-white mb-1">HIIT w/ Sarah</p>
            <p className="text-sm text-muted-foreground">Tomorrow, 6:00 AM</p>
          </div>

          <div className="bg-zinc-900 p-6 border border-white/5 rounded-none">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-10 w-10 bg-primary/20 flex items-center justify-center">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-bold text-white uppercase tracking-wider">Membership</h3>
            </div>
            <p className="text-xl font-heading font-bold text-white mb-1">Forged Elite</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm text-muted-foreground">Active</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="bg-zinc-900 p-6 border border-white/5">
            <h3 className="font-heading font-bold text-white text-xl mb-6">RECENT ACTIVITY</h3>
            <div className="space-y-4">
              {[
                { activity: "Check-in", time: "Today, 6:15 AM" },
                { activity: "Completed: Power Lifting", time: "Yesterday, 5:30 PM" },
                { activity: "Check-in", time: "Monday, 6:00 AM" },
                { activity: "Membership Payment", time: "Feb 1, 2024" },
              ].map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-3 border-b border-white/5 last:border-0">
                  <span className="text-white font-medium">{item.activity}</span>
                  <span className="text-sm text-muted-foreground">{item.time}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-zinc-900 p-6 border border-white/5">
            <h3 className="font-heading font-bold text-white text-xl mb-6">RECOMMENDED CLASSES</h3>
            <div className="space-y-4">
              {[
                { name: "Advanced HIIT", time: "Tue, 6:00 PM" },
                { name: "Mobility & Flow", time: "Wed, 7:00 AM" },
                { name: "Strength Workshop", time: "Sat, 10:00 AM" },
              ].map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-3 border-b border-white/5 last:border-0">
                  <div>
                    <span className="text-white font-medium block">{item.name}</span>
                    <span className="text-sm text-muted-foreground">{item.time}</span>
                  </div>
                  <Button size="sm" variant="outline" className="uppercase text-xs font-bold">Book</Button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-zinc-900 p-6 border border-white/5">
            <h3 className="font-heading font-bold text-white text-xl mb-6 flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              BMI CALCULATOR
            </h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="weight" className="text-white">Weight (kg)</Label>
                <Input 
                  id="weight"
                  type="number" 
                  placeholder="e.g. 75" 
                  value={weight} 
                  onChange={(e) => setWeight(e.target.value)}
                  className="bg-black/50 border-white/10 text-white rounded-none"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height" className="text-white">Height (cm)</Label>
                <Input 
                  id="height"
                  type="number" 
                  placeholder="e.g. 180" 
                  value={height} 
                  onChange={(e) => setHeight(e.target.value)}
                  className="bg-black/50 border-white/10 text-white rounded-none"
                />
              </div>
              <Button 
                onClick={calculateBMI} 
                className="w-full uppercase font-bold tracking-wider rounded-none hover:bg-primary/90"
              >
                Calculate
              </Button>

              {bmi !== null && (
                <div className="mt-6 p-4 bg-black/50 border border-primary/20 text-center">
                  <p className="text-sm text-muted-foreground mb-1">YOUR BMI</p>
                  <p className="text-3xl font-heading font-bold text-primary">{bmi.toFixed(1)}</p>
                  <p className="text-sm mt-2 text-white font-bold tracking-wider uppercase">
                    {bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal weight" : bmi < 30 ? "Overweight" : "Obese"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
