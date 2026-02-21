import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { useMutation } from "@tanstack/react-query";

const formSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  subject: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export default function Contact() {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const contactMutation = useMutation({
    mutationFn: (values: z.infer<typeof formSchema>) =>
      fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(values),
      }).then(r => {
        if (!r.ok) throw new Error("Failed to send message");
        return r.json();
      }),
    onSuccess: () => {
      toast({
        title: "Message Sent",
        description: "We'll get back to you within 24 hours.",
      });
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    contactMutation.mutate(values);
  }

  return (
    <div className="pt-20">
      <div className="bg-zinc-900 py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-white mb-6">CONTACT US</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Have questions? We have answers.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-24">
        <div className="grid md:grid-cols-2 gap-16">
          <div>
            <h2 className="text-3xl font-heading font-bold text-white mb-8">GET IN TOUCH</h2>
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-primary/10 flex items-center justify-center shrink-0">
                  <MapPin className="text-primary h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg uppercase mb-1">Visit Us</h4>
                  <p className="text-muted-foreground">123 Iron Street, Muscle District<br />New York, NY 10001</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-primary/10 flex items-center justify-center shrink-0">
                  <Phone className="text-primary h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg uppercase mb-1">Call Us</h4>
                  <p className="text-muted-foreground">+1 (555) 123-4567</p>
                  <p className="text-muted-foreground">+1 (555) 987-6543</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-primary/10 flex items-center justify-center shrink-0">
                  <Mail className="text-primary h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg uppercase mb-1">Email Us</h4>
                  <p className="text-muted-foreground">info@ironforge.gym</p>
                  <p className="text-muted-foreground">support@ironforge.gym</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-primary/10 flex items-center justify-center shrink-0">
                  <Clock className="text-primary h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg uppercase mb-1">Opening Hours</h4>
                  <p className="text-muted-foreground">Mon - Fri: 24 Hours</p>
                  <p className="text-muted-foreground">Sat - Sun: 6:00 AM - 10:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-zinc-900 p-8 border border-white/5">
            <h2 className="text-2xl font-heading font-bold text-white mb-6">SEND A MESSAGE</h2>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white uppercase font-bold text-xs tracking-wider">Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" className="bg-black border-white/10 text-white h-12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white uppercase font-bold text-xs tracking-wider">Email</FormLabel>
                      <FormControl>
                        <Input placeholder="john@example.com" className="bg-black border-white/10 text-white h-12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white uppercase font-bold text-xs tracking-wider">Message</FormLabel>
                      <FormControl>
                        <Textarea placeholder="How can we help you?" className="bg-black border-white/10 text-white min-h-[150px]" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full h-12 uppercase font-bold tracking-wider text-lg" disabled={contactMutation.isPending}>
                  {contactMutation.isPending ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
