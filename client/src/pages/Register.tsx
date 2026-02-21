import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dumbbell } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useState } from "react";

const formSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  confirmPassword: z.string().min(6),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export default function Register() {
  const { register } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      await register(values.name, values.email, values.password);
    } catch {
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 bg-black relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/class-group.jpg')] bg-cover bg-center opacity-40" />
        <div className="relative z-10 text-center p-12">
          <h2 className="text-5xl font-heading font-bold text-white mb-6">START TODAY</h2>
          <p className="text-xl text-gray-300 max-w-md mx-auto">
            The only bad workout is the one that didn't happen.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 bg-zinc-950 flex items-center justify-center p-8">
        <div className="max-w-md w-full">
          <div className="mb-10 text-center lg:text-left">
            <Link href="/">
              <a className="inline-flex items-center gap-2 group mb-8">
                <Dumbbell className="h-8 w-8 text-primary" />
                <span className="font-heading font-bold text-2xl tracking-tighter text-white">
                  IRON<span className="text-primary">FORGE</span>
                </span>
              </a>
            </Link>
            <h1 className="text-3xl font-heading font-bold text-white mb-2">CREATE ACCOUNT</h1>
            <p className="text-muted-foreground">Join the elite community today.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white uppercase font-bold text-xs tracking-wider">Full Name</FormLabel>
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
                      <Input placeholder="name@example.com" className="bg-black border-white/10 text-white h-12" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white uppercase font-bold text-xs tracking-wider">Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" className="bg-black border-white/10 text-white h-12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white uppercase font-bold text-xs tracking-wider">Confirm</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" className="bg-black border-white/10 text-white h-12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" className="w-full h-12 uppercase font-bold tracking-wider text-lg mt-4" disabled={isSubmitting}>
                {isSubmitting ? "Creating Account..." : "Join Now"}
              </Button>
            </form>
          </Form>

          <p className="mt-8 text-center text-muted-foreground text-sm">
            Already a member?{" "}
            <Link href="/login">
              <a className="text-primary font-bold hover:underline">Sign In</a>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
