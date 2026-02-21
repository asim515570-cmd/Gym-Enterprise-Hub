import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { useState, useRef } from "react";
import { useLocation, Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import {
  ShoppingCart, Trash2, Plus, Minus, ArrowLeft, Upload, CheckCircle2,
  CreditCard, Smartphone, Wallet,
} from "lucide-react";

const PAYMENT_ACCOUNTS = [
  { method: "EasyPaisa", number: "0309-9525469", holder: "ELITE POWER GYM", icon: Smartphone, color: "bg-green-50 border-green-200 text-green-700" },
  { method: "JazzCash", number: "0309-9525469", holder: "ELITE POWER GYM", icon: CreditCard, color: "bg-red-50 border-red-200 text-red-700" },
  { method: "SadaPay", number: "0309-9525469", holder: "ELITE POWER GYM", icon: Wallet, color: "bg-purple-50 border-purple-200 text-purple-700" },
];

export default function Checkout() {
  const { items, removeItem, updateQuantity, clearCart, totalAmount } = useCart();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [step, setStep] = useState<"cart" | "payment" | "success">("cart");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      toast({ title: "Invalid file", description: "Please upload a JPG, PNG, or WebP image.", variant: "destructive" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 5MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const res = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
      });
      if (!res.ok) throw new Error("Upload request failed");
      const { uploadURL, objectPath } = await res.json();

      const uploadRes = await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!uploadRes.ok) throw new Error("Upload failed");

      setScreenshotUrl(objectPath);
      setPreviewUrl(URL.createObjectURL(file));
    } catch (err: any) {
      toast({ title: "Upload Failed", description: err.message || "Failed to upload screenshot", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const orderMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/shop-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          products: items.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
          totalAmount: totalAmount.toFixed(2),
          paymentMethod,
          transactionId: transactionId.trim(),
          screenshotUrl,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({ message: "Failed to place order" }));
        throw new Error(data.message);
      }
      return res.json();
    },
    onSuccess: () => {
      clearCart();
      setStep("success");
    },
    onError: (err: any) => {
      toast({ title: "Order Failed", description: err.message, variant: "destructive" });
    },
  });

  if (items.length === 0 && step !== "success") {
    return (
      <div className="pt-20 min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-16 text-center">
          <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">Your Cart is Empty</h2>
          <p className="text-gray-500 mb-6">Add some products from the shop to get started.</p>
          <Link href="/shop">
            <Button className="rounded-lg gap-2" data-testid="button-continue-shopping">
              <ArrowLeft className="h-4 w-4" /> Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-gray-50" data-testid="checkout-page">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <AnimatePresence mode="wait">
          {step === "success" ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
              >
                <CheckCircle2 className="h-20 w-20 text-green-500 mx-auto mb-6" />
              </motion.div>
              <h2 className="text-3xl font-heading font-bold text-gray-900 mb-3">Order Submitted</h2>
              <p className="text-gray-500 max-w-md mx-auto mb-8">
                Your order has been submitted and is awaiting admin approval. You will receive a notification once your order is confirmed.
              </p>
              <div className="flex gap-4 justify-center">
                <Link href="/shop">
                  <Button variant="outline" className="rounded-lg gap-2">
                    <ShoppingCart className="h-4 w-4" /> Continue Shopping
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button className="rounded-lg">View Dashboard</Button>
                </Link>
              </div>
            </motion.div>
          ) : step === "cart" ? (
            <motion.div key="cart" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-heading font-bold text-gray-900">Your Cart</h1>
                <Link href="/shop">
                  <Button variant="ghost" className="gap-2 text-gray-600">
                    <ArrowLeft className="h-4 w-4" /> Continue Shopping
                  </Button>
                </Link>
              </div>

              <div className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden mb-6">
                {items.map((item) => (
                  <div key={item.id} data-testid={`cart-item-${item.id}`} className="flex items-center gap-4 p-4 border-b border-gray-50 last:border-b-0">
                    <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">{item.name}</h4>
                      <p className="text-primary font-bold">${item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-lg"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        data-testid={`button-decrease-${item.id}`}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center font-bold text-gray-900" data-testid={`text-qty-${item.id}`}>{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-lg"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        data-testid={`button-increase-${item.id}`}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="text-lg font-bold text-gray-900 w-24 text-right">${(item.price * item.quantity).toFixed(2)}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-400 hover:text-red-600 h-8 w-8"
                      onClick={() => removeItem(item.id)}
                      data-testid={`button-remove-${item.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-600 font-medium">Total ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span className="text-2xl font-heading font-bold text-gray-900" data-testid="text-cart-total">${totalAmount.toFixed(2)}</span>
                </div>
                {user ? (
                  <Button
                    className="w-full rounded-lg py-6 text-base font-bold"
                    onClick={() => setStep("payment")}
                    data-testid="button-proceed-to-payment"
                  >
                    Proceed to Payment
                  </Button>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-500 mb-3">Please login to place your order.</p>
                    <Link href="/login">
                      <Button className="rounded-lg">Login to Continue</Button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div key="payment" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-3 mb-8">
                <Button variant="ghost" size="icon" onClick={() => setStep("cart")} className="rounded-lg">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <h1 className="text-3xl font-heading font-bold text-gray-900">Payment</h1>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Payment Accounts</h3>
                    <p className="text-sm text-gray-500 mb-4">
                      Send <span className="font-bold text-gray-900">${totalAmount.toFixed(2)}</span> to any of the following accounts:
                    </p>
                    <div className="space-y-3">
                      {PAYMENT_ACCOUNTS.map((acc) => (
                        <div
                          key={acc.method}
                          onClick={() => setPaymentMethod(acc.method)}
                          className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                            paymentMethod === acc.method
                              ? "border-primary bg-primary/5"
                              : `${acc.color} hover:border-primary/50`
                          }`}
                          data-testid={`payment-method-${acc.method}`}
                        >
                          <acc.icon className="h-6 w-6 shrink-0" />
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">{acc.method}</p>
                            <p className="text-sm text-gray-600">{acc.number}</p>
                            <p className="text-xs text-gray-500">{acc.holder}</p>
                          </div>
                          {paymentMethod === acc.method && (
                            <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                              <CheckCircle2 className="h-4 w-4 text-white" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                    <p className="text-amber-800 text-sm font-medium">
                      After sending payment, upload the screenshot for verification. Your order will be approved after admin confirmation.
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h3>
                    <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                      {items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span className="text-gray-600">{item.name} x{item.quantity}</span>
                          <span className="font-medium text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-gray-100 pt-3 flex justify-between">
                      <span className="font-bold text-gray-900">Total</span>
                      <span className="text-xl font-bold text-primary">${totalAmount.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-6 space-y-4">
                    <h3 className="text-lg font-bold text-gray-900">Payment Details</h3>

                    <div className="space-y-2">
                      <Label className="text-gray-900 font-bold text-xs tracking-wider">Transaction ID</Label>
                      <Input
                        placeholder="Enter your transaction ID"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        className="bg-gray-50 border-gray-200 h-11 rounded-lg"
                        data-testid="input-transaction-id"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-gray-900 font-bold text-xs tracking-wider">Payment Screenshot</Label>
                      <input
                        type="file"
                        ref={fileRef}
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      {previewUrl ? (
                        <div className="relative">
                          <img src={previewUrl} alt="Screenshot" className="w-full h-40 object-cover rounded-lg border border-gray-200" />
                          <Button
                            variant="outline"
                            size="sm"
                            className="absolute top-2 right-2 rounded-lg"
                            onClick={() => fileRef.current?.click()}
                          >
                            Change
                          </Button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileRef.current?.click()}
                          className="w-full h-32 border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-colors"
                          disabled={uploading}
                          data-testid="button-upload-screenshot"
                        >
                          {uploading ? (
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                          ) : (
                            <>
                              <Upload className="h-6 w-6 text-gray-400" />
                              <span className="text-sm text-gray-500">Click to upload screenshot</span>
                              <span className="text-xs text-gray-400">JPG, PNG, WebP (max 5MB)</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <Button
                      className="w-full rounded-lg py-6 text-base font-bold"
                      disabled={!paymentMethod || !transactionId.trim() || !screenshotUrl || orderMutation.isPending}
                      onClick={() => orderMutation.mutate()}
                      data-testid="button-submit-order"
                    >
                      {orderMutation.isPending ? "Submitting Order..." : "Submit Order"}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
