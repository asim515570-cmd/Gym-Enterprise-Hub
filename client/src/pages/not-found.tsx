import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md bg-zinc-900 border-white/10">
        <CardContent className="pt-6 text-center">
          <div className="flex flex-col items-center mb-6 gap-4">
            <div className="h-16 w-16 bg-red-500/10 rounded-full flex items-center justify-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
            <h1 className="text-3xl font-heading font-bold text-white">404 NOT FOUND</h1>
          </div>

          <p className="text-muted-foreground mb-8">
            The page you are looking for has been moved or does not exist.
          </p>

          <Link href="/">
            <Button className="w-full uppercase font-bold tracking-wider">
              Return Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
