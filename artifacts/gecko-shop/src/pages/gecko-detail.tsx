import { useRoute } from "wouter";
import { useGetGecko, useCreateInquiry } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, ArrowLeft, Info, Send } from "lucide-react";
import { Link } from "wouter";

const inquirySchema = z.object({
  buyerName: z.string().min(2, "Name is required"),
  buyerEmail: z.string().email("Valid email is required"),
  message: z.string().min(10, "Please tell us a bit more about your setup")
});

type InquiryFormValues = z.infer<typeof inquirySchema>;

export function GeckoDetail() {
  const [, params] = useRoute("/geckos/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  const { toast } = useToast();

  const { data: gecko, isLoading } = useGetGecko(id, { 
    query: { enabled: !!id } 
  });

  const createInquiry = useCreateInquiry();

  const form = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      buyerName: "",
      buyerEmail: "",
      message: ""
    }
  });

  const onSubmit = (data: InquiryFormValues) => {
    createInquiry.mutate({
      data: {
        geckoId: id,
        ...data
      }
    }, {
      onSuccess: () => {
        toast({
          title: "Inquiry sent!",
          description: "We'll get back to you shortly about this little one."
        });
        form.reset();
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to send inquiry. Please try again."
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 text-primary">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!gecko) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-2xl mb-4">Gecko not found</h2>
        <Link href="/shop">
          <Button variant="outline">Return to Shop</Button>
        </Link>
      </div>
    );
  }

  const isAvailable = gecko.status === "available";

  return (
    <div className="container mx-auto px-4 py-8 lg:py-12">
      <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-8">
        <ArrowLeft className="w-4 h-4" />
        Back to Shop
      </Link>

      <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
        {/* Left Col - Image */}
        <div className="space-y-6">
          <div className="aspect-square lg:aspect-[4/5] rounded-2xl overflow-hidden bg-card border border-border/50 shadow-xl relative">
            {gecko.imageUrl ? (
              <img 
                src={gecko.imageUrl} 
                alt={gecko.name} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground font-serif italic bg-secondary/10">
                No photo available
              </div>
            )}
            
            <div className="absolute top-4 right-4 flex gap-2">
              {gecko.featured && (
                <Badge variant="secondary" className="bg-secondary/90 text-secondary-foreground backdrop-blur-sm">Featured</Badge>
              )}
              {gecko.status === "available" && <Badge className="bg-primary/90 text-primary-foreground backdrop-blur-sm">Available</Badge>}
              {gecko.status === "sold" && <Badge variant="secondary" className="backdrop-blur-sm opacity-90">Sold</Badge>}
              {gecko.status === "reserved" && <Badge variant="outline" className="bg-background/80 backdrop-blur-sm border-primary text-primary">Reserved</Badge>}
            </div>
          </div>
        </div>

        {/* Right Col - Details & Form */}
        <div className="flex flex-col">
          <div className="mb-8">
            <h1 className="text-4xl lg:text-5xl font-serif font-semibold mb-2">{gecko.name}</h1>
            <p className="text-xl text-muted-foreground italic mb-6">{gecko.species}</p>
            
            <div className="text-3xl font-medium text-primary mb-8">
              ${gecko.price.toLocaleString()}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-card border border-border/50 rounded-xl p-4">
                <div className="text-sm text-muted-foreground mb-1">Sex</div>
                <div className="font-medium capitalize">{gecko.sex || "Unknown"}</div>
              </div>
              <div className="bg-card border border-border/50 rounded-xl p-4">
                <div className="text-sm text-muted-foreground mb-1">Age</div>
                <div className="font-medium">{gecko.age || "Unknown"}</div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-serif text-xl font-medium border-b border-border/50 pb-2">About {gecko.name}</h3>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {gecko.description || "No description provided."}
              </p>
            </div>
          </div>

          <div className="mt-auto bg-card border border-border/50 rounded-2xl p-6 lg:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Info className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-medium">Interested?</h3>
                <p className="text-sm text-muted-foreground">Reach out to learn more or reserve.</p>
              </div>
            </div>

            {isAvailable ? (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <FormField
                      control={form.control}
                      name="buyerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Jane Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="buyerEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input placeholder="jane@example.com" type="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message / Setup Details</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Tell us about your terrarium setup and experience..." 
                            className="resize-none h-24"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={createInquiry.isPending}
                  >
                    {createInquiry.isPending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send Inquiry
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            ) : (
              <div className="bg-muted p-4 rounded-xl text-center">
                <p className="text-muted-foreground">
                  This gecko is currently <span className="font-medium text-foreground">{gecko.status}</span> and unavailable for new inquiries.
                </p>
                <Link href="/shop">
                  <Button variant="outline" className="mt-4 w-full">Browse Available Geckos</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
