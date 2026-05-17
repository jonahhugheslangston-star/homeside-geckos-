import { Link } from "wouter";
import { useListFeaturedGeckos } from "@workspace/api-client-react";
import { GeckoCard } from "@/components/gecko-card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Leaf, Heart, Sun } from "lucide-react";

export function Home() {
  const { data: featuredGeckos, isLoading } = useListFeaturedGeckos();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative w-full py-20 lg:py-32 overflow-hidden">
        <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center">
          <div className="max-w-2xl z-10">
            <h1 className="text-5xl lg:text-7xl font-serif font-semibold text-foreground leading-[1.1] mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
              Find your new <span className="text-primary italic">little companion.</span>
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-8 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150">
              A curated collection of healthy, well-loved Brooks House Geckos. We believe every gecko has a personality, and we're here to help you find the perfect match for your terrarium.
            </p>
            <div className="flex flex-wrap items-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
              <Link href="/shop">
                <Button size="lg" className="h-14 px-8 text-base font-medium rounded-full shadow-lg hover:shadow-primary/25 transition-all">
                  Browse Available Geckos
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="relative z-10 lg:ml-auto animate-in fade-in zoom-in-95 duration-1000 delay-200">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-[4/3] max-w-lg mx-auto border-8 border-card rotate-[-2deg] hover:rotate-0 transition-transform duration-500">
              <img 
                src="/hero-gecko.png" 
                alt="Beautiful house gecko in a terrarium" 
                className="w-full h-full object-cover"
              />
            </div>
            {/* Decorative background blob for image */}
            <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/20 rounded-full blur-[80px]" />
          </div>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="py-24 bg-card/50 border-y border-border/50 relative">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-xl font-medium">Ethically Raised</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Every gecko is raised in optimal conditions with proper heating, lighting, and a varied diet. We care deeply about their health.
              </p>
            </div>
            <div className="flex flex-col items-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
                <Leaf className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-xl font-medium">Natural Habitats</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                We believe in bioactive, naturalistic enclosures. We can provide guidance on setting up the perfect home for your new friend.
              </p>
            </div>
            <div className="flex flex-col items-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <Sun className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-xl font-medium">Lifetime Support</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Our relationship doesn't end at the sale. We're always available to answer questions and provide husbandry advice.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Geckos */}
      <section className="py-24 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-12">
            <div className="max-w-xl">
              <h2 className="text-3xl lg:text-4xl font-serif font-semibold mb-4">Featured Friends</h2>
              <p className="text-muted-foreground text-lg">
                Meet some of our current favorites. These little ones have particularly charming personalities.
              </p>
            </div>
            <Link href="/shop" className="hidden sm:inline-flex text-primary font-medium hover:text-primary/80 transition-colors items-center gap-1">
              View all
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-card border border-border/50 rounded-xl h-[400px] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredGeckos?.map((gecko, idx) => (
                <div 
                  key={gecko.id} 
                  className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both"
                  style={{ animationDelay: `${idx * 150}ms` }}
                >
                  <GeckoCard gecko={gecko} />
                </div>
              ))}
            </div>
          )}
          
          <div className="mt-8 text-center sm:hidden">
            <Link href="/shop" className="inline-flex text-primary font-medium hover:text-primary/80 transition-colors items-center gap-1">
              View all
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
