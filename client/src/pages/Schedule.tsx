import { SCHEDULE } from "@/lib/data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Schedule() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="pt-20">
      <div className="bg-zinc-900 py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-white mb-6">CLASS SCHEDULE</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Book your spot and show up ready to work.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-24">
        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="p-4 border-b-2 border-primary text-primary font-heading text-xl uppercase">Time</th>
                {days.map(day => (
                  <th key={day} className="p-4 border-b border-white/10 font-heading text-lg text-white uppercase">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SCHEDULE.map((slot, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 border-b border-white/5 font-mono text-primary/80">{slot.time}</td>
                  <td className="p-4 border-b border-white/5 text-gray-400">{slot.mon}</td>
                  <td className="p-4 border-b border-white/5 text-gray-400">{slot.tue}</td>
                  <td className="p-4 border-b border-white/5 text-gray-400">{slot.wed}</td>
                  <td className="p-4 border-b border-white/5 text-gray-400">{slot.thu}</td>
                  <td className="p-4 border-b border-white/5 text-gray-400">{slot.fri}</td>
                  <td className="p-4 border-b border-white/5 text-gray-400">{slot.sat}</td>
                  <td className="p-4 border-b border-white/5 text-gray-400">{slot.sun}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Tabs View */}
        <div className="lg:hidden">
          <Tabs defaultValue="Mon">
            <TabsList className="w-full grid grid-cols-4 md:grid-cols-7 h-auto bg-transparent gap-2 mb-8">
              {days.map(day => (
                <TabsTrigger 
                  key={day} 
                  value={day}
                  className="data-[state=active]:bg-primary data-[state=active]:text-white bg-white/5 border border-white/5"
                >
                  {day}
                </TabsTrigger>
              ))}
            </TabsList>
            
            {days.map(day => (
              <TabsContent key={day} value={day} className="space-y-4">
                {SCHEDULE.map((slot, idx) => (
                  <div key={idx} className="bg-zinc-900 border border-white/5 p-6 flex justify-between items-center">
                    <div>
                      <span className="text-primary font-mono text-sm block mb-1">{slot.time}</span>
                      <h3 className="text-xl font-heading font-bold text-white">
                        {/* Access dynamic property safely in TypeScript would need index signature, 
                            for mockup just mapping directly or using 'as any' is acceptable for speed */}
                        {(slot as any)[day.toLowerCase()]}
                      </h3>
                    </div>
                    <button className="px-4 py-2 bg-white/5 text-xs font-bold uppercase hover:bg-primary hover:text-white transition-colors">
                      Book
                    </button>
                  </div>
                ))}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
}
