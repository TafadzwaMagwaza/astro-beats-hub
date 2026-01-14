import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Music,
  Mic,
  Headphones,
  Sparkles,
  Clock,
  CheckCircle2,
  Star,
  Search,
  ArrowRight,
  Play,
  Zap,
  Award,
  TrendingUp,
  MessageSquare,
  Users,
  Loader2,
} from "lucide-react";

interface Service {
  id: string;
  name: string;
  description: string | null;
  base_price_cents: number;
  is_active: boolean;
  created_at: string;
  category?: string;
  features?: string[];
  delivery_time?: string;
  revisions?: number;
  is_featured?: boolean;
}

const SERVICE_CATEGORIES = [
  { id: "all", label: "All Services", icon: Sparkles },
  { id: "production", label: "Production", icon: Music },
  { id: "mixing", label: "Mixing", icon: Headphones },
  { id: "mastering", label: "Mastering", icon: Award },
  { id: "recording", label: "Recording", icon: Mic },
];

const FEATURED_BENEFITS = [
  { icon: Clock, text: "Fast turnaround time" },
  { icon: CheckCircle2, text: "Professional quality" },
  { icon: TrendingUp, text: "Unlimited revisions*" },
  { icon: Award, text: "Industry-standard tools" },
];

const FAQS = [
  {
    question: "How long does it take to complete a service?",
    answer:
      "Delivery times vary by service. Most mixing projects are completed within 3-5 days, while full productions can take 1-2 weeks. Rush delivery is available for an additional fee.",
  },
  {
    question: "What if I'm not satisfied with the result?",
    answer:
      "We offer unlimited revisions until you're completely satisfied with the final product. Your happiness is our priority.",
  },
  {
    question: "What file formats do you accept?",
    answer:
      "We accept WAV, AIFF, MP3, and most common audio formats. For best results, we recommend sending uncompressed WAV files at 24-bit/44.1kHz or higher.",
  },
  {
    question: "Can I request a custom service package?",
    answer:
      "Absolutely! Contact us to discuss your specific needs, and we'll create a custom package tailored to your project.",
  },
];

const Services = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"price_low" | "price_high" | "popular">("popular");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [showServiceDialog, setShowServiceDialog] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkUser();
    loadServices();
  }, []);

  useEffect(() => {
    filterAndSortServices();
  }, [services, searchQuery, selectedCategory, sortBy]);

  const checkUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUser(user);
  };

  const loadServices = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Add mock data for categories and features if not in database
      const servicesWithExtras = (data || []).map((service) => ({
        ...service,
        category: service.category || getServiceCategory(service.name),
        features: service.features || getServiceFeatures(service.name),
        delivery_time: service.delivery_time || "3-5 days",
        revisions: service.revisions || 3,
        is_featured: service.is_featured || false,
      }));

      setServices(servicesWithExtras);
    } catch (error) {
      console.error("Error loading services:", error);
      toast({
        title: "Error",
        description: "Failed to load services. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortServices = () => {
    let result = [...services];

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (service) =>
          service.name.toLowerCase().includes(query) ||
          service.description?.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (selectedCategory !== "all") {
      result = result.filter((service) => service.category === selectedCategory);
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "price_low":
          return a.base_price_cents - b.base_price_cents;
        case "price_high":
          return b.base_price_cents - a.base_price_cents;
        case "popular":
        default:
          // Featured first, then by creation date
          if (a.is_featured && !b.is_featured) return -1;
          if (!a.is_featured && b.is_featured) return 1;
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
      }
    });

    setFilteredServices(result);
  };

  const handleBookService = (service: Service) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to book a service.",
        variant: "destructive",
      });
      navigate("/auth", { state: { from: `/book-service/${service.id}` } });
      return;
    }
    navigate(`/book-service/${service.id}`);
  };

  const handleViewDetails = (service: Service) => {
    setSelectedService(service);
    setShowServiceDialog(true);
  };

  const getServiceCategory = (name: string): string => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes("mix")) return "mixing";
    if (lowerName.includes("master")) return "mastering";
    if (lowerName.includes("record")) return "recording";
    return "production";
  };

  const getServiceFeatures = (name: string): string[] => {
    // Default features based on service type
    const features = [
      "Professional quality output",
      "Unlimited revisions",
      "Fast delivery",
      "Industry-standard tools",
    ];
    return features;
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toFixed(2);
  };

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Card key={i} className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-muted rounded w-3/4 mb-2" />
            <div className="h-4 bg-muted rounded w-1/2" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded" />
              <div className="h-4 bg-muted rounded" />
              <div className="h-4 bg-muted rounded w-5/6" />
            </div>
          </CardContent>
          <CardFooter>
            <div className="h-10 bg-muted rounded w-full" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );

  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
        <Sparkles className="h-10 w-10 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">No services found</h3>
      <p className="text-muted-foreground text-center mb-6 max-w-md">
        {searchQuery || selectedCategory !== "all"
          ? "Try adjusting your filters or search query"
          : "No services are available at the moment"}
      </p>
      {(searchQuery || selectedCategory !== "all") && (
        <Button
          onClick={() => {
            setSearchQuery("");
            setSelectedCategory("all");
          }}
          variant="outline"
        >
          Clear Filters
        </Button>
      )}
    </div>
  );

  const ServiceCard = ({ service }: { service: Service }) => (
    <Card
      className={cn(
        "group relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 cursor-pointer",
        service.is_featured && "border-primary/50 bg-primary/5"
      )}
      onClick={() => handleViewDetails(service)}
    >
      {service.is_featured && (
        <div className="absolute top-4 right-4 z-10">
          <Badge className="bg-gradient-to-r from-primary to-accent">
            <Star className="h-3 w-3 mr-1 fill-current" />
            Featured
          </Badge>
        </div>
      )}

      <CardHeader>
        <div className="flex items-start justify-between gap-2 mb-2">
          <CardTitle className="text-xl group-hover:text-primary transition-colors">
            {service.name}
          </CardTitle>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{service.delivery_time}</span>
          <Separator orientation="vertical" className="h-4" />
          <span>{service.revisions} revisions</span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-muted-foreground line-clamp-3">{service.description}</p>

        {service.features && service.features.length > 0 && (
          <ul className="space-y-2">
            {service.features.slice(0, 3).map((feature, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="pt-2">
          <div className="text-3xl font-bold text-primary">
            ${formatPrice(service.base_price_cents)}
          </div>
          <p className="text-xs text-muted-foreground">Starting price</p>
        </div>
      </CardContent>

      <CardFooter className="flex gap-2">
        <Button
          className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            handleBookService(service);
          }}
        >
          Book Now
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
        <Button variant="outline" onClick={(e) => e.stopPropagation()}>
          Details
        </Button>
      </CardFooter>

      {/* Hover gradient effect */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
    </Card>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background -z-10" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto mb-12 animate-fade-in">
            <div className="inline-block mb-4 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
              Professional Music Services
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text">
              Elevate Your Music to{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Professional Standards
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed">
              From mixing and mastering to custom beat production - work with
              experienced professionals to bring your musical vision to life
            </p>

            {/* Benefits Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
              {FEATURED_BENEFITS.map((benefit, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center gap-2 p-4 rounded-lg bg-card/50 backdrop-blur-sm border border-border/50 animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <benefit.icon className="h-6 w-6 text-primary" />
                  <span className="text-sm text-center">{benefit.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="py-8 border-b bg-card/50 backdrop-blur-sm sticky top-16 z-40">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search */}
            <div className="relative flex-1 w-full lg:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 w-full lg:w-auto">
              {SERVICE_CATEGORIES.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="whitespace-nowrap"
                >
                  <category.icon className="h-4 w-4 mr-2" />
                  {category.label}
                </Button>
              ))}
            </div>

            {/* Sort */}
            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger className="w-full lg:w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">Most Popular</SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Results Count */}
          {!loading && (
            <div className="mt-4 text-sm text-muted-foreground">
              Showing {filteredServices.length} of {services.length} services
            </div>
          )}
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-12 flex-1">
        <div className="container mx-auto px-4">
          {loading ? (
            <LoadingSkeleton />
          ) : filteredServices.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service, index) => (
                <div
                  key={service.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <ServiceCard service={service} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
              <p className="text-muted-foreground">
                Get answers to common questions about our services
              </p>
            </div>

            <Accordion type="single" collapsible className="space-y-4">
              {FAQS.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="border rounded-lg px-6 bg-background"
                >
                  <AccordionTrigger className="hover:no-underline">
                    <span className="text-left font-medium">{faq.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary to-accent text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
            Join hundreds of artists who trust us with their music production needs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              variant="secondary"
              onClick={() => (user ? window.scrollTo({ top: 0, behavior: "smooth" }) : navigate("/auth"))}
              className="text-base"
            >
              {user ? "Browse Services" : "Get Started"}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-transparent border-white text-white hover:bg-white/10"
              onClick={() => navigate("/contact")}
            >
              <MessageSquare className="mr-2 h-5 w-5" />
              Contact Us
            </Button>
          </div>
        </div>
      </section>

      {/* Service Details Dialog */}
      <Dialog open={showServiceDialog} onOpenChange={setShowServiceDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedService && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <DialogTitle className="text-2xl">{selectedService.name}</DialogTitle>
                    <DialogDescription className="text-lg mt-2">
                      ${formatPrice(selectedService.base_price_cents)} starting price
                    </DialogDescription>
                  </div>
                  {selectedService.is_featured && (
                    <Badge className="bg-gradient-to-r from-primary to-accent">
                      <Star className="h-3 w-3 mr-1 fill-current" />
                      Featured
                    </Badge>
                  )}
                </div>
              </DialogHeader>

              <div className="space-y-6">
                {/* Service Info */}
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <span>{selectedService.delivery_time} delivery</span>
                  </div>
                  <Separator orientation="vertical" className="h-4" />
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>{selectedService.revisions} revisions</span>
                  </div>
                </div>

                <Separator />

                {/* Description */}
                <div>
                  <h3 className="font-semibold mb-2">About This Service</h3>
                  <p className="text-muted-foreground">{selectedService.description}</p>
                </div>

                {/* Features */}
                {selectedService.features && selectedService.features.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold mb-3">What's Included</h3>
                      <ul className="space-y-2">
                        {selectedService.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </div>

              <DialogFooter className="sm:justify-between gap-2">
                <Button variant="outline" onClick={() => setShowServiceDialog(false)}>
                  Close
                </Button>
                <Button
                  className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
                  onClick={() => {
                    setShowServiceDialog(false);
                    handleBookService(selectedService);
                  }}
                >
                  Book This Service
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default Services;