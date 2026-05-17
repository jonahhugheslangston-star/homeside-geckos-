import { Link } from "wouter";
import { Gecko } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";

interface GeckoCardProps {
  gecko: Gecko;
}

export function GeckoCard({ gecko }: GeckoCardProps) {
  const getStatusBadge = () => {
    switch (gecko.status) {
      case "available":
        return <Badge className="bg-primary hover:bg-primary/90">Available</Badge>;
      case "sold":
        return <Badge variant="secondary" className="opacity-70">Sold</Badge>;
      case "reserved":
        return <Badge variant="outline" className="border-primary text-primary">Reserved</Badge>;
      default:
        return null;
    }
  };

  return (
    <Link href={`/geckos/${gecko.id}`} className="group block">
      <div className="bg-card border border-border/50 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/30 hover:-translate-y-1">
        <div className="aspect-[4/3] relative overflow-hidden bg-muted">
          {gecko.imageUrl ? (
            <img 
              src={gecko.imageUrl} 
              alt={gecko.name} 
              className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-secondary/10">
              <span className="text-muted-foreground font-serif italic text-sm">No photo</span>
            </div>
          )}
          <div className="absolute top-3 right-3 z-10">
            {getStatusBadge()}
          </div>
        </div>
        <div className="p-5">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="font-serif font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
                {gecko.name}
              </h3>
              <p className="text-sm text-muted-foreground italic">{gecko.species}</p>
            </div>
            <div className="font-medium text-foreground">
              ${gecko.price.toLocaleString()}
            </div>
          </div>
          
          <div className="flex items-center gap-3 mt-4 text-xs text-muted-foreground">
            {gecko.sex && gecko.sex !== "unknown" && (
              <span className="capitalize px-2 py-1 bg-background rounded-md border border-border/50">
                {gecko.sex}
              </span>
            )}
            {gecko.age && (
              <span className="px-2 py-1 bg-background rounded-md border border-border/50">
                {gecko.age}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
