import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Home from "@/pages/Home";
import Services from "@/pages/Services";
import Trainers from "@/pages/Trainers";
import Pricing from "@/pages/Pricing";
import Schedule from "@/pages/Schedule";
import Contact from "@/pages/Contact";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Shop from "@/pages/Shop";
import Checkout from "@/pages/Checkout";
import AIAgent from "@/pages/AIAgent";
import Admission from "@/pages/Admission";
import Admin from "@/pages/Admin";
import PaymentInstructions from "@/pages/PaymentInstructions";
import Inquiry from "@/pages/Inquiry";
import VerifyEmail from "@/pages/VerifyEmail";
import { AuthProvider } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";

function Router() {
  const [location] = useLocation();
  
  const isAuthPage = location === "/login" || location === "/register" || location.startsWith("/verify-email");
  const isFullScreenPage = location === "/ai-agent";

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {!isAuthPage && <Navbar />}
      <main className="flex-grow">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/services" component={Services} />
          <Route path="/trainers" component={Trainers} />
          <Route path="/pricing" component={Pricing} />
          <Route path="/schedule" component={Schedule} />
          <Route path="/contact" component={Contact} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/shop" component={Shop} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/ai-agent" component={AIAgent} />
          <Route path="/admission" component={Admission} />
          <Route path="/admin" component={Admin} />
          <Route path="/payment" component={PaymentInstructions} />
          <Route path="/inquiry" component={Inquiry} />
          <Route path="/verify-email" component={VerifyEmail} />
          <Route component={NotFound} />
        </Switch>
      </main>
      {!isAuthPage && !isFullScreenPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
