import { Button } from "@/components/ui/button";
import { ShoppingCart, Star, Plus, Minus } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCart } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Shop() {
  const [filter, setFilter] = useState("All");
  const { addItem, items, totalItems } = useCart();
  const { toast } = useToast();

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetch("/api/products", { credentials: "include" }).then(r => r.json()),
  });

  const categories = products
    ? ["All", ...Array.from(new Set((products as any[]).map(p => p.category)))]
    : ["All"];
  
  const filteredProducts = products
    ? filter === "All" 
      ? products 
      : (products as any[]).filter(p => p.category === filter)
    : [];

  const handleAddToCart = (product: any) => {
    addItem({ id: product.id, name: product.name, price: product.price, image: product.image });
    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const getItemQty = (productId: number) => {
    const item = items.find(i => i.id === productId);
    return item?.quantity || 0;
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-gray-900 mb-4 tracking-tighter">
            ELITE <span className="text-primary">POWER GYM</span> Shop
          </h1>
          <p className="text-gray-500">
            Fuel your workout and represent the team with our premium supplements, gear, and apparel.
          </p>
        </div>

        {totalItems > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mb-8"
          >
            <Link href="/checkout">
              <Button className="gap-3 rounded-xl px-8 py-6 text-base font-bold shadow-lg" data-testid="button-go-to-checkout">
                <ShoppingCart className="h-5 w-5" />
                View Cart ({totalItems} {totalItems === 1 ? "item" : "items"})
              </Button>
            </Link>
          </motion.div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="border border-gray-200 bg-white rounded-xl shadow-md overflow-hidden flex flex-col">
                <div className="aspect-square animate-pulse bg-gray-200" />
                <div className="p-6 space-y-3">
                  <div className="h-6 w-3/4 animate-pulse bg-gray-200 rounded" />
                  <div className="h-8 w-1/3 animate-pulse bg-gray-200 rounded" />
                  <div className="h-10 w-full animate-pulse bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {categories.map(category => (
                <Button
                  key={category}
                  variant={filter === category ? "default" : "outline"}
                  onClick={() => setFilter(category)}
                  className={`rounded-lg font-bold tracking-wider ${
                    filter === category ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border-gray-200 hover:border-primary text-gray-700"
                  }`}
                >
                  {category}
                </Button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((product: any) => {
                const qty = getItemQty(product.id);
                return (
                  <div key={product.id} data-testid={`card-product-${product.id}`} className="group border border-gray-200 bg-white rounded-xl shadow-md hover:shadow-lg hover:-translate-y-1 transition-all overflow-hidden flex flex-col">
                    <div className="relative aspect-square overflow-hidden bg-gray-100">
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                      />
                      <div className="absolute top-4 left-4 bg-white/90 px-3 py-1 text-xs font-bold text-gray-700 tracking-wider border border-gray-200 rounded-lg">
                        {product.category}
                      </div>
                      {qty > 0 && (
                        <div className="absolute top-4 right-4 bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                          {qty}
                        </div>
                      )}
                    </div>
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-heading font-bold text-gray-900">{product.name}</h3>
                        <div className="flex items-center gap-1 text-primary">
                          <Star className="h-4 w-4 fill-primary" />
                          <span className="text-sm font-bold">{product.rating}</span>
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-gray-900 mt-auto mb-6">${parseFloat(product.price).toFixed(2)}</p>
                      <Button 
                        className="w-full font-bold tracking-wider rounded-lg gap-2"
                        variant={qty > 0 ? "default" : "outline"}
                        onClick={() => handleAddToCart(product)}
                        data-testid={`button-add-to-cart-${product.id}`}
                      >
                        <ShoppingCart className="h-4 w-4" /> {qty > 0 ? `In Cart (${qty})` : "Add to Cart"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
