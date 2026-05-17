import { useState, useEffect } from "react";
import { 
  useGetShopStats, 
  useListGeckos, 
  useListInquiries,
  useUpdateGeckoStatus,
  useDeleteGecko,
  useCreateGecko,
  useUpdateGecko,
  getListGeckosQueryKey,
  getGetShopStatsQueryKey,
  Gecko
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Loader2, Plus, Trash2, Edit, Check, X, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const STORAGE_KEY = "gecko_admin_auth";

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        localStorage.setItem(STORAGE_KEY, "true");
        onSuccess();
      } else {
        setError("Incorrect password. Please try again.");
      }
    } catch {
      setError("Could not connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-serif font-semibold text-foreground">Admin Access</h1>
          <p className="text-muted-foreground text-sm mt-1">Enter your password to manage the shop</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            className="h-12 text-base"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full h-12 rounded-full text-base" disabled={loading || !password}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}

const geckoSchema = z.object({
  name: z.string().min(1, "Required"),
  species: z.string().min(1, "Required"),
  price: z.coerce.number().min(0),
  age: z.string().optional(),
  sex: z.enum(["male", "female", "unknown"]).optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  status: z.enum(["available", "sold", "reserved"]).optional(),
  featured: z.boolean().optional()
});

export function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) === "true";
  });

  if (!isAuthenticated) {
    return <AdminLogin onSuccess={() => setIsAuthenticated(true)} />;
  }
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingGecko, setEditingGecko] = useState<Gecko | null>(null);

  const { data: stats, isLoading: statsLoading } = useGetShopStats();
  const { data: geckos, isLoading: geckosLoading } = useListGeckos();
  const { data: inquiries, isLoading: inquiriesLoading } = useListInquiries();

  const updateStatus = useUpdateGeckoStatus();
  const deleteGecko = useDeleteGecko();
  const createGecko = useCreateGecko();
  const updateGecko = useUpdateGecko();

  const form = useForm<z.infer<typeof geckoSchema>>({
    resolver: zodResolver(geckoSchema),
    defaultValues: {
      status: "available",
      sex: "unknown",
      featured: false
    }
  });

  const editForm = useForm<z.infer<typeof geckoSchema>>({
    resolver: zodResolver(geckoSchema),
  });

  useEffect(() => {
    if (editingGecko) {
      editForm.reset({
        name: editingGecko.name,
        species: editingGecko.species,
        price: editingGecko.price,
        age: editingGecko.age || "",
        sex: editingGecko.sex || "unknown",
        description: editingGecko.description || "",
        imageUrl: editingGecko.imageUrl || "",
        status: editingGecko.status,
        featured: editingGecko.featured || false
      });
    }
  }, [editingGecko, editForm]);

  const handleStatusChange = (id: number, status: "available" | "sold" | "reserved") => {
    updateStatus.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          toast({ title: "Status updated" });
          queryClient.invalidateQueries({ queryKey: getListGeckosQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetShopStatsQueryKey() });
        }
      }
    );
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this listing?")) {
      deleteGecko.mutate(
        { id },
        {
          onSuccess: () => {
            toast({ title: "Listing deleted" });
            queryClient.invalidateQueries({ queryKey: getListGeckosQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetShopStatsQueryKey() });
          }
        }
      );
    }
  };

  const onSubmitAdd = (data: z.infer<typeof geckoSchema>) => {
    createGecko.mutate(
      { data },
      {
        onSuccess: () => {
          toast({ title: "Gecko added successfully" });
          setIsAddOpen(false);
          form.reset();
          queryClient.invalidateQueries({ queryKey: getListGeckosQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetShopStatsQueryKey() });
        }
      }
    );
  };

  const onSubmitEdit = (data: z.infer<typeof geckoSchema>) => {
    if (!editingGecko) return;
    updateGecko.mutate(
      { id: editingGecko.id, data },
      {
        onSuccess: () => {
          toast({ title: "Gecko updated successfully" });
          setEditingGecko(null);
          queryClient.invalidateQueries({ queryKey: getListGeckosQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetShopStatsQueryKey() });
        }
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-serif font-semibold mb-2">Shop Dashboard</h1>
        <p className="text-muted-foreground">Manage your listings and view inquiries.</p>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-card rounded-xl animate-pulse" />)}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <Card className="bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground font-medium">Total Listings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{stats.totalListings}</div>
            </CardContent>
          </Card>
          <Card className="bg-primary/10 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-primary font-medium">Available</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold text-primary">{stats.available}</div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground font-medium">Total Inquiries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{stats.totalInquiries}</div>
            </CardContent>
          </Card>
          <Card className="bg-secondary/10 border-secondary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-secondary-foreground font-medium">Recent Inquiries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold text-secondary-foreground">{stats.recentInquiries}</div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <Tabs defaultValue="listings">
        <TabsList className="mb-6 bg-card border border-border/50">
          <TabsTrigger value="listings" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Gecko Listings
          </TabsTrigger>
          <TabsTrigger value="inquiries" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Buyer Inquiries
          </TabsTrigger>
        </TabsList>

        <TabsContent value="listings">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-serif font-medium">All Geckos</h2>
            
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Listing
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="font-serif text-2xl">Add New Gecko</DialogTitle>
                </DialogHeader>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmitAdd)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="species"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Species</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price ($)</FormLabel>
                            <FormControl><Input type="number" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="sex"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sex</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>
                                <SelectItem value="unknown">Unknown</SelectItem>
                                <SelectItem value="male">Male</SelectItem>
                                <SelectItem value="female">Female</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="age"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Age (optional)</FormLabel>
                            <FormControl><Input {...field} value={field.value || ""} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="imageUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Image URL (optional)</FormLabel>
                            <FormControl><Input {...field} value={field.value || ""} placeholder="/hero-gecko.png" /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="featured"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 col-span-2">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Feature on homepage</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl><Textarea {...field} value={field.value || ""} className="h-24" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" className="w-full mt-4" disabled={createGecko.isPending}>
                      {createGecko.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Listing"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={!!editingGecko} onOpenChange={(open) => !open && setEditingGecko(null)}>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="font-serif text-2xl">Edit Gecko</DialogTitle>
                </DialogHeader>
                
                <Form {...editForm}>
                  <form onSubmit={editForm.handleSubmit(onSubmitEdit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={editForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={editForm.control}
                        name="species"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Species</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={editForm.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price ($)</FormLabel>
                            <FormControl><Input type="number" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={editForm.control}
                        name="sex"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sex</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>
                                <SelectItem value="unknown">Unknown</SelectItem>
                                <SelectItem value="male">Male</SelectItem>
                                <SelectItem value="female">Female</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={editForm.control}
                        name="age"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Age (optional)</FormLabel>
                            <FormControl><Input {...field} value={field.value || ""} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={editForm.control}
                        name="imageUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Image URL (optional)</FormLabel>
                            <FormControl><Input {...field} value={field.value || ""} placeholder="/hero-gecko.png" /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={editForm.control}
                        name="featured"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 col-span-2">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Feature on homepage</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={editForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl><Textarea {...field} value={field.value || ""} className="h-24" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" className="w-full mt-4" disabled={updateGecko.isPending}>
                      {updateGecko.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Listing"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-card border border-border/50 rounded-xl overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Gecko</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {geckosLoading ? (
                  <TableRow><TableCell colSpan={5} className="h-24 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                ) : geckos?.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No listings found.</TableCell></TableRow>
                ) : (
                  geckos?.map(gecko => (
                    <TableRow key={gecko.id}>
                      <TableCell>
                        <div className="font-medium text-foreground flex items-center gap-2">
                          {gecko.name}
                          {gecko.featured && <Badge variant="secondary" className="text-[10px] h-4 px-1 py-0">Featured</Badge>}
                        </div>
                        <div className="text-xs text-muted-foreground">{gecko.species}</div>
                      </TableCell>
                      <TableCell>${gecko.price}</TableCell>
                      <TableCell>
                        <Select 
                          defaultValue={gecko.status} 
                          onValueChange={(val: any) => handleStatusChange(gecko.id, val)}
                        >
                          <SelectTrigger className="h-8 w-[130px] text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="available">Available</SelectItem>
                            <SelectItem value="reserved">Reserved</SelectItem>
                            <SelectItem value="sold">Sold</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {format(new Date(gecko.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={() => setEditingGecko(gecko)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => handleDelete(gecko.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="inquiries">
          <h2 className="text-xl font-serif font-medium mb-6">Recent Inquiries</h2>
          <div className="bg-card border border-border/50 rounded-xl overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Interested In</TableHead>
                  <TableHead>Message</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inquiriesLoading ? (
                  <TableRow><TableCell colSpan={4} className="h-24 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                ) : inquiries?.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No inquiries yet.</TableCell></TableRow>
                ) : (
                  inquiries?.map(inquiry => (
                    <TableRow key={inquiry.id}>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(inquiry.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{inquiry.buyerName}</div>
                        <div className="text-xs text-muted-foreground">{inquiry.buyerEmail}</div>
                      </TableCell>
                      <TableCell>
                        {inquiry.geckoName ? (
                          <Badge variant="outline" className="font-serif">{inquiry.geckoName}</Badge>
                        ) : (
                          <span className="text-muted-foreground text-xs">Deleted listing</span>
                        )}
                      </TableCell>
                      <TableCell className="max-w-md">
                        <p className="text-sm text-foreground truncate">{inquiry.message}</p>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
