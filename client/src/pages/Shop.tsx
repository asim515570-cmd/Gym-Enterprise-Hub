import { Button } from "@/components/ui/button";
import { ShoppingCart, Star } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

export default function Shop() {
  const [filter, setFilter] = useState("All");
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

  const handleAddToCart = (name: string) => {
    toast({
      title: "Added to Cart",
      description: `${name} has been added to your cart.`,
    });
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
              {filteredProducts.map((product: any) => (
                <div key={product.id} className="group border border-gray-200 bg-white rounded-xl shadow-md hover:shadow-lg hover:-translate-y-1 transition-all overflow-hidden flex flex-col">
                  <div className="relative aspect-square overflow-hidden bg-gray-100">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                    />
                    <div className="absolute top-4 left-4 bg-white/90 px-3 py-1 text-xs font-bold text-gray-700 tracking-wider border border-gray-200 rounded-lg">
                      {product.category}
                    </div>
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
                      variant="outline"
                      onClick={() => handleAddToCart(product.name)}
                    >
                      <ShoppingCart className="h-4 w-4" /> Add to Cart
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
