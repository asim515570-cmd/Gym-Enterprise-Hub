import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dumbbell } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useState, useEffect } from "react";

const formSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export default function Login() {
  const { login, user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      setLocation("/dashboard");
    }
  }, [user, isLoading, setLocation]);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      await login(values.email, values.password);
    } catch {
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 bg-primary relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/hero-gym.jpg')] bg-cover bg-center opacity-20" />
        <div className="relative z-10 text-center p-12">
          <h2 className="text-5xl font-heading font-bold text-white mb-6">Welcome Back</h2>
          <p className="text-xl text-white/80 max-w-md mx-auto">
            Consistency is the key to progress. Let's get to work.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 bg-gray-50 flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <div className="mb-10 text-center lg:text-left">
            <Link href="/" className="inline-flex items-center gap-2 group mb-8">
                <Dumbbell className="h-8 w-8 text-primary" />
                <span className="font-heading font-bold text-2xl tracking-tighter text-gray-900">
                  ELITE <span className="text-primary">POWER GYM</span>
                </span>
            </Link>
            <h1 className="text-3xl font-heading font-bold text-gray-900 mb-2">Member Login</h1>
            <p className="text-gray-500">Enter your credentials to access your account.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Email</FormLabel>
                    <FormControl>
                      <Input placeholder="name@example.com" className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-12 font-bold tracking-wider text-lg mt-4 rounded-lg" disabled={isSubmitting}>
                {isSubmitting ? "Signing In..." : "Sign In"}
              </Button>
            </form>
          </Form>

          <p className="mt-8 text-center text-gray-500 text-sm">
            Don't have an account?{" "}
            <Link href="/register" className="text-primary font-bold hover:underline">Join Now</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
