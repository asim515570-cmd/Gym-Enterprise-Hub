import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Activity, Calendar, CreditCard, User, LogOut } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="pt-20 min-h-screen bg-zinc-950">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-white">WELCOME, JOHN</h1>
            <p className="text-muted-foreground">Here's your activity overview for this week.</p>
          </div>
          <Link href="/">
            <Button variant="outline" className="gap-2">
              <LogOut className="h-4 w-4" /> Sign Out
            </Button>
          </Link>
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

        <div className="grid lg:grid-cols-2 gap-8">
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
        </div>
      </div>
    </div>
  );
}
