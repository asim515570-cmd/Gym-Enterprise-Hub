import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

export default function Schedule() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const { data: classes, isLoading } = useQuery({
    queryKey: ["classes"],
    queryFn: () => fetch("/api/classes", { credentials: "include" }).then(r => r.json()),
  });

  const schedule = useMemo(() => {
    if (!classes) return [];
    const timeMap: Record<string, Record<string, string>> = {};
    classes.forEach((cls: any) => {
      if (!timeMap[cls.time]) {
        timeMap[cls.time] = {};
      }
      timeMap[cls.time][cls.day] = cls.name;
    });
    const times = Object.keys(timeMap).sort();
    return times.map(time => ({
      time,
      mon: timeMap[time]["Mon"] || "",
      tue: timeMap[time]["Tue"] || "",
      wed: timeMap[time]["Wed"] || "",
      thu: timeMap[time]["Thu"] || "",
      fri: timeMap[time]["Fri"] || "",
      sat: timeMap[time]["Sat"] || "",
      sun: timeMap[time]["Sun"] || "",
    }));
  }, [classes]);

  return (
    <div className="pt-20">
      <div className="bg-gray-50 py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-gray-900 mb-6">Class Schedule</h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            Book your spot and show up ready to work.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-24">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-12 w-full animate-pulse bg-gray-200 rounded-lg" />
            ))}
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="p-4 border-b-2 border-primary text-primary font-heading text-xl">Time</th>
                    {days.map(day => (
                      <th key={day} className="p-4 border-b border-gray-200 font-heading text-lg text-gray-900">{day}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((slot, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 border-b border-gray-100 font-mono text-primary/80">{slot.time}</td>
                      <td className="p-4 border-b border-gray-100 text-gray-600">{slot.mon}</td>
                      <td className="p-4 border-b border-gray-100 text-gray-600">{slot.tue}</td>
                      <td className="p-4 border-b border-gray-100 text-gray-600">{slot.wed}</td>
                      <td className="p-4 border-b border-gray-100 text-gray-600">{slot.thu}</td>
                      <td className="p-4 border-b border-gray-100 text-gray-600">{slot.fri}</td>
                      <td className="p-4 border-b border-gray-100 text-gray-600">{slot.sat}</td>
                      <td className="p-4 border-b border-gray-100 text-gray-600">{slot.sun}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden">
              <Tabs defaultValue="Mon">
                <TabsList className="w-full grid grid-cols-4 md:grid-cols-7 h-auto bg-transparent gap-2 mb-8">
                  {days.map(day => (
                    <TabsTrigger 
                      key={day} 
                      value={day}
                      className="data-[state=active]:bg-primary data-[state=active]:text-white bg-gray-100 border border-gray-200 rounded-lg"
                    >
                      {day}
                    </TabsTrigger>
                  ))}
                </TabsList>
                
                {days.map(day => (
                  <TabsContent key={day} value={day} className="space-y-4">
                    {schedule.map((slot, idx) => (
                      <div key={idx} className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 flex justify-between items-center">
                        <div>
                          <span className="text-primary font-mono text-sm block mb-1">{slot.time}</span>
                          <h3 className="text-xl font-heading font-bold text-gray-900">
                            {(slot as any)[day.toLowerCase()]}
                          </h3>
                        </div>
                        <button className="px-4 py-2 bg-gray-100 text-xs font-bold rounded-lg hover:bg-primary hover:text-white transition-colors">
                          Book
                        </button>
                      </div>
                    ))}
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
