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
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  confirmPassword: z.string().min(6),
  age: z.coerce.number().min(13).max(120).optional().or(z.literal("")),
  weight: z.coerce.number().min(20).max(500),
  height: z.coerce.number().min(50).max(300).optional().or(z.literal("")),
  fitnessGoal: z.string().optional(),
  emergencyContact: z.string().optional(),
  healthHistory: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export default function Register() {
  const { register, user, isLoading } = useAuth();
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
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      age: "" as any,
      weight: "" as any,
      height: "" as any,
      fitnessGoal: "",
      emergencyContact: "",
      healthHistory: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      await register({
        name: values.name,
        email: values.email,
        password: values.password,
        age: values.age && values.age !== "" ? Number(values.age) : undefined,
        weight: Number(values.weight),
        height: values.height && values.height !== "" ? Number(values.height) : undefined,
        fitnessGoal: values.fitnessGoal || undefined,
        emergencyContact: values.emergencyContact || undefined,
        healthHistory: values.healthHistory || undefined,
      });
    } catch {
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 bg-primary relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/class-group.jpg')] bg-cover bg-center opacity-20" />
        <div className="relative z-10 text-center p-12">
          <h2 className="text-5xl font-heading font-bold text-white mb-6">Start Today</h2>
          <p className="text-xl text-white/80 max-w-md mx-auto">
            The only bad workout is the one that didn't happen.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 bg-gray-50 flex items-center justify-center p-8">
        <div className="max-w-lg w-full bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <div className="mb-8 text-center lg:text-left">
            <Link href="/" className="inline-flex items-center gap-2 group mb-6">
                <Dumbbell className="h-8 w-8 text-primary" />
                <span className="font-heading font-bold text-2xl tracking-tighter text-gray-900">
                  ELITE <span className="text-primary">POWER GYM</span>
                </span>
            </Link>
            <h1 className="text-3xl font-heading font-bold text-gray-900 mb-2" data-testid="text-register-title">Create Account</h1>
            <p className="text-gray-500">Join the elite community today.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Muhammad Ali" className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg" data-testid="input-name" {...field} />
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
                    <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Email</FormLabel>
                    <FormControl>
                      <Input placeholder="name@example.com" className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg" data-testid="input-email" {...field} />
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
                      <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg" data-testid="input-password" {...field} />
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
                      <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Confirm</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg" data-testid="input-confirm-password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="pt-2 pb-1">
                <p className="text-xs text-gray-400 font-bold tracking-wider uppercase">Physical Information</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Age</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="25" className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg" data-testid="input-age" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Weight (kg) *</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="75" className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg" data-testid="input-weight" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Height (cm)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="180" className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg" data-testid="input-height" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fitnessGoal"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Fitness Goal</FormLabel>
                      <FormControl>
                        <select
                          className="w-full bg-gray-50 border border-gray-200 text-gray-900 h-12 rounded-lg px-3 text-sm"
                          data-testid="select-fitness-goal"
                          {...field}
                        >
                          <option value="">Select Goal</option>
                          <option value="Weight Loss">Weight Loss</option>
                          <option value="Muscle Gain">Muscle Gain</option>
                          <option value="Maintain">Maintain</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="emergencyContact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Emergency Contact</FormLabel>
                      <FormControl>
                        <Input placeholder="Contact info" className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg" data-testid="input-emergency-contact" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="healthHistory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-900 font-bold text-xs tracking-wider">Health History (Optional)</FormLabel>
                    <FormControl>
                      <textarea
                        placeholder="Any medical conditions, allergies, or past injuries..."
                        rows={3}
                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        data-testid="textarea-health-history"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full h-12 font-bold tracking-wider text-lg mt-4 rounded-lg" disabled={isSubmitting} data-testid="button-register">
                {isSubmitting ? "Creating Account..." : "Join Now"}
              </Button>
            </form>
          </Form>

          <p className="mt-8 text-center text-gray-500 text-sm">
            Already a member?{" "}
            <Link href="/login" className="text-primary font-bold hover:underline" data-testid="link-login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
