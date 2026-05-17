import { useState } from "react";
import { useListGeckos } from "@workspace/api-client-react";
import { GeckoCard } from "@/components/gecko-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Search } from "lucide-react";

export function Shop() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [speciesFilter, setSpeciesFilter] = useState<string>("");
  
  const { data: geckos, isLoading } = useListGeckos({
    status: statusFilter !== "all" ? (statusFilter as any) : undefined,
    species: speciesFilter || undefined
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mb-12">
        <h1 className="text-4xl lg:text-5xl font-serif font-semibold mb-4">Available Geckos</h1>
        <p className="text-lg text-muted-foreground">
          Browse our current residents looking for their forever homes.
        </p>
      </div>

      <div className="bg-card border border-border/50 rounded-2xl p-6 mb-10 flex flex-col sm:flex-row gap-6 items-end">
        <div className="w-full sm:w-64 space-y-2">
          <Label>Status</Label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Geckos</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="reserved">Reserved</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="w-full sm:w-64 space-y-2 relative">
          <Label>Species</Label>
          <div className="relative">
            <Input 
              placeholder="Filter by species..." 
              value={speciesFilter}
              onChange={(e) => setSpeciesFilter(e.target.value)}
              className="pl-9"
            />
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-32 text-primary">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : geckos && geckos.length > 0 ? (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {geckos.map((gecko, idx) => (
            <div 
              key={gecko.id}
              className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <GeckoCard gecko={gecko} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-card border border-border/50 rounded-2xl">
          <h3 className="font-serif text-xl font-medium mb-2">No geckos found</h3>
          <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
        </div>
      )}
    </div>
  );
}
