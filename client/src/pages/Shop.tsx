import { Button } from "@/components/ui/button";
import { ShoppingCart, Star } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const products = [
  {
    id: 1,
    name: "IronForge Whey Isolate",
    category: "Supplements",
    price: 49.99,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 2,
    name: "Pre-Workout Xtreme",
    category: "Supplements",
    price: 39.99,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 3,
    name: "Heavy Duty Lifting Belt",
    category: "Gear",
    price: 55.00,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1584865288642-42078afe6942?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 4,
    name: "Forge Performance Tee",
    category: "Apparel",
    price: 29.99,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 5,
    name: "Premium Wrist Wraps",
    category: "Gear",
    price: 19.99,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1562771242-a02d9096c85c?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 6,
    name: "BCAA Recovery Blend",
    category: "Supplements",
    price: 34.99,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&q=80&w=400",
  }
];

export default function Shop() {
  const [filter, setFilter] = useState("All");
  const { toast } = useToast();

  const categories = ["All", ...Array.from(new Set(products.map(p => p.category)))];
  
  const filteredProducts = filter === "All" 
    ? products 
    : products.filter(p => p.category === filter);

  const handleAddToCart = (name: string) => {
    toast({
      title: "Added to Cart",
      description: `${name} has been added to your cart.`,
    });
  };

  return (
    <div className="pt-20 min-h-screen bg-zinc-950">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4 uppercase tracking-tighter">
            IRON<span className="text-primary">FORGE</span> SHOP
          </h1>
          <p className="text-muted-foreground">
            Fuel your workout and represent the forge with our premium supplements, gear, and apparel.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map(category => (
            <Button
              key={category}
              variant={filter === category ? "default" : "outline"}
              onClick={() => setFilter(category)}
              className={`rounded-none uppercase font-bold tracking-wider ${
                filter === category ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border-white/20 hover:border-primary text-white"
              }`}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map(product => (
            <div key={product.id} className="group border border-white/10 bg-zinc-900/50 hover:border-primary transition-colors overflow-hidden flex flex-col">
              <div className="relative aspect-square overflow-hidden bg-zinc-800">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-full object-cover mix-blend-luminosity group-hover:mix-blend-normal transition-all duration-500 scale-100 group-hover:scale-105"
                />
                <div className="absolute top-4 left-4 bg-black/80 px-3 py-1 text-xs font-bold uppercase text-white tracking-wider border border-white/10">
                  {product.category}
                </div>
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-heading font-bold text-white">{product.name}</h3>
                  <div className="flex items-center gap-1 text-primary">
                    <Star className="h-4 w-4 fill-primary" />
                    <span className="text-sm font-bold">{product.rating}</span>
                  </div>
                </div>
                <p className="text-2xl font-bold text-white mt-auto mb-6">${product.price.toFixed(2)}</p>
                <Button 
                  className="w-full uppercase font-bold tracking-wider rounded-none group-hover:bg-primary group-hover:text-black transition-colors gap-2"
                  variant="outline"
                  onClick={() => handleAddToCart(product.name)}
                >
                  <ShoppingCart className="h-4 w-4" /> Add to Cart
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
