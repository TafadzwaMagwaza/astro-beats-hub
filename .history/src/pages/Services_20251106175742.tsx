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
  Award,
  TrendingUp,
  MessageSquare,
  RefreshCw,
  Zap,
  ShieldCheck,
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

      // Add default values for optional fields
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
    return [
      "Professional quality output",
      "Unlimited revisions",
      "Fast delivery",
      "Industry-standard tools",
    ];
  };

  const getCategoryIcon = (category?: string) => {
    switch (category) {
      case "mixing":
        return Headphones;
      case "mastering":
        return Award;
      case "recording":
        return Mic;
      case "production":
        return Music;
      default:
        return Sparkles;
    }
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toFixed(2);
  };

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Card key={i} className="animate-pulse overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20" />
          <CardHeader className="space-y-4">
            <div className="h-6 bg-muted rounded w-3/4" />
            <div className="h-4 bg-muted rounded w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded" />
              <div className="h-4 bg-muted rounded" />
              <div className="h-4 bg-muted rounded w-5/6" />
            </div>
            <div className="h-12 bg-muted rounded" />
          </CardContent>
          <CardFooter className="gap-2">
            <div className="h-10 bg-muted rounded flex-1" />
            <div className="h-10 bg-muted rounded w-20" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );

  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
          <Sparkles className="h-12 w-12 text-primary animate-pulse" />
        </div>
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent/30 animate-ping" />
      </div>
      <h3 className="text-2xl font-bold mb-2">No services found</h3>
      <p className="text-muted-foreground text-center mb-8 max-w-md">
        {searchQuery || selectedCategory !== "all"
          ? "Try adjusting your filters or search query to find what you're looking for"
          : "No services are available at the moment. Please check back soon!"}
      </p>
      {(searchQuery || selectedCategory !== "all") && (
        <Button
          onClick={() => {
            setSearchQuery("");
            setSelectedCategory("all");
          }}
          variant="outline"
          size="lg"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Clear All Filters
        </Button>
      )}
    </div>
  );

  const ServiceCard = ({ service }: { service: Service }) => {
    const CategoryIcon = getCategoryIcon(service.category);

    return (
      <Card
        className={cn(
          "group relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-primary/20 cursor-pointer border-2",
          service.is_featured
            ? "border-primary/50 bg-gradient-to-br from-primary/5 via-background to-accent/5"
            : "border-border hover:border-primary/50"
        )}
        onClick={() => handleViewDetails(service)}
      >
        {/* Top Gradient Bar */}
        <div
          className={cn(
            "h-1.5 bg-gradient-to-r transition-all duration-500",
            service.is_featured
              ? "from-primary via-accent to-primary"
              : "from-muted via-muted to-muted group-hover:from-primary group-hover:via-accent group-hover:to-primary"
          )}
        />

        {/* Featured Badge */}
        {service.is_featured && (
          <div className="absolute top-6 -right-10 rotate-45 bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-bold py-1 px-12 shadow-lg z-10">
            <Star className="inline h-3 w-3 mr-1 fill-current" />
            FEATURED
          </div>
        )}

        <CardHeader className="space-y-4 pb-4">
          {/* Category Icon & Badge */}
          <div className="flex items-start justify-between gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 group-hover:scale-110 transition-transform duration-300">
              <CategoryIcon className="h-6 w-6 text-primary" />
            </div>
            <Badge
              variant="secondary"
              className="capitalize text-xs font-semibold px-3 py-1"
            >
              {service.category}
            </Badge>
          </div>

          {/* Title */}
          <div>
            <CardTitle className="text-xl lg:text-2xl font-bold leading-tight group-hover:text-primary transition-colors duration-300 mb-2">
              {service.name}
            </CardTitle>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5 bg-muted/50 rounded-full px-2.5 py-1">
                <Clock className="h-3.5 w-3.5 text-primary" />
                <span className="font-medium">{service.delivery_time}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-muted/50 rounded-full px-2.5 py-1">
                <RefreshCw className="h-3.5 w-3.5 text-primary" />
                <span className="font-medium">{service.revisions} revisions</span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pb-6">
          {/* Description */}
          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 min-h-[2.5rem]">
            {service.description}
          </p>

          <Separator className="opacity-50" />

          {/* Features */}
          {service.features && service.features.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <Zap className="h-3.5 w-3.5" />
                What's Included
              </h4>
              <ul className="space-y-2">
                {service.features.slice(0, 3).map((feature, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 text-sm group/item"
                  >
                    <div className="mt-0.5 p-0.5 rounded-full bg-primary/10 group-hover/item:bg-primary/20 transition-colors">
                      <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                    </div>
                    <span className="text-foreground/90 leading-snug">{feature}</span>
                  </li>
                ))}
              </ul>
              {service.features.length > 3 && (
                <p className="text-xs text-primary font-medium">
                  +{service.features.length - 3} more features
                </p>
              )}
            </div>
          )}

          {/* Price Section */}
          <div className="pt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                ${formatPrice(service.base_price_cents)}
              </span>
              <span className="text-sm text-muted-foreground font-medium">USD</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" />
              Starting price • No hidden fees
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex gap-2 pt-4 border-t bg-muted/20">
          <Button
            className="flex-1 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground font-semibold shadow-lg hover:shadow-xl transition-all duration-300 group/btn"
            onClick={(e) => {
              e.stopPropagation();
              handleBookService(service);
            }}
          >
            Book Now
            <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="hover:bg-primary/10 hover:text-primary hover:border-primary/50 transition-all duration-300"
            onClick={(e) => {
              e.stopPropagation();
              handleViewDetails(service);
            }}
          >
            <MessageSquare className="h-4 w-4" />
          </Button>
        </CardFooter>

        {/* Bottom Hover Effect */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)`,
              backgroundSize: "32px 32px",
            }}
          />
        </div>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative py-16 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background -z-10" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse delay-1000" />

        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto mb-12">
            <Badge className="mb-6 px-4 py-2 text-sm font-semibold bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20 text-primary hover:bg-primary/20">
              <Sparkles className="mr-2 h-4 w-4" />
              Professional Music Services
            </Badge>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Elevate Your Music to{" "}
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient">
                Professional Standards
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed max-w-3xl mx-auto">
              From mixing and mastering to custom beat production - work with
              experienced professionals to bring your musical vision to life
            </p>

            {/* Benefits Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
              {FEATURED_BENEFITS.map((benefit, index) => (
                <div
                  key={index}
                  className="group/benefit flex flex-col items-center gap-3 p-5 rounded-xl bg-card/80 backdrop-blur-sm border border-border/50 hover:border-primary/50 hover:bg-card transition-all duration-300 hover:shadow-lg"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="p-3 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 group-hover/benefit:from-primary/20 group-hover/benefit:to-accent/20 transition-all duration-300">
                    <benefit.icon className="h-6 w-6 text-primary" />
                  </div>
                  <span className="text-sm text-center font-medium leading-snug">
                    {benefit.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="py-6 border-y bg-card/80 backdrop-blur-sm sticky top-0 z-40 shadow-sm">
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
                className="pl-10 h-11"
              />
            </div>

            {/* Category Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 w-full lg:w-auto scrollbar-hide">
              {SERVICE_CATEGORIES.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className={cn(
                    "whitespace-nowrap transition-all duration-300",
                    selectedCategory === category.id &&
                      "bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
                  )}
                >
                  <category.icon className="h-4 w-4 mr-2" />
                  {category.label}
                </Button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger className="w-full lg:w-[200px] h-11">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Most Popular
                  </div>
                </SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Results Count */}
          {!loading && (
            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Showing <span className="font-semibold text-foreground">{filteredServices.length}</span> of{" "}
              <span className="font-semibold text-foreground">{services.length}</span> services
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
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
      <section className="py-20 bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
                <MessageSquare className="mr-2 h-3.5 w-3.5" />
                FAQ
              </Badge>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-muted-foreground text-lg">
                Get answers to common questions about our services
              </p>
            </div>

            <Accordion type="single" collapsible className="space-y-4">
              {FAQS.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="border-2 rounded-xl px-6 bg-card hover:border-primary/50 transition-colors duration-300 shadow-sm"
                >
                  <AccordionTrigger className="hover:no-underline py-5">
                    <span className="text-left font-semibold text-base">
                      {faq.question}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent -z-10" />
        <div className="absolute inset-0 bg-grid-white/[0.05] -z-10" />

        <div className="container mx-auto px-4 text-center relative">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-primary-foreground">
              Ready to Get Started?
            </h2>
            <p className="text-lg sm:text-xl mb-10 text-primary-foreground/90 leading-relaxed">
              Join hundreds of artists who trust us with their music production needs
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                variant="secondary"
                onClick={() =>
                  user
                    ? window.scrollTo({ top: 0, behavior: "smooth" })
                    : navigate("/auth")
                }
                className="text-base font-semibold px-8 h-12 shadow-xl hover:shadow-2xl transition-all duration-300"
              >
                {user ? "Browse Services" : "Get Started"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-2 border-white text-white hover:bg-white/10 backdrop-blur-sm text-base font-semibold px-8 h-12"
                onClick={() => navigate("/contact")}
              >
                <MessageSquare className="mr-2 h-5 w-5" />
                Contact Us
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Service Details Dialog */}
      <Dialog open={showServiceDialog} onOpenChange={setShowServiceDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedService && (
            <>
              {/* Header Gradient */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-accent to-primary" />

              <DialogHeader className="space-y-4 pt-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {(() => {
                        const Icon = getCategoryIcon(selectedService.category);
                        return (
                          <div className="p-2.5 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
                            <Icon className="h-6 w-6 text-primary" />
                          </div>
                        );
                      })()}
                      <Badge variant="secondary" className="capitalize">
                        {selectedService.category}
                      </Badge>
                    </div>

                    <DialogTitle className="text-2xl lg:text-3xl font-bold leading-tight">
                      {selectedService.name}
                    </DialogTitle>

                    <div className="flex items-baseline gap-3 mt-4">
                      <span className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                        ${formatPrice(selectedService.base_price_cents)}
                      </span>
                      <DialogDescription className="text-base">
                        starting price
                      </DialogDescription>
                    </div>
                  </div>

                  {selectedService.is_featured && (
                    <Badge className="bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg">
                      <Star className="h-3.5 w-3.5 mr-1.5 fill-current" />
                      Featured
                    </Badge>
                  )}
                </div>

                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-4 p-4 rounded-lg bg-muted/50 border">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Delivery</p>
                      <p className="font-semibold">{selectedService.delivery_time}</p>
                    </div>
                  </div>
                  <Separator orientation="vertical" className="h-10" />
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Revisions</p>
                      <p className="font-semibold">{selectedService.revisions} included</p>
                    </div>
                  </div>
                  <Separator orientation="vertical" className="h-10" />
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Guarantee</p>
                      <p className="font-semibold">100% Satisfaction</p>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-6 py-4">
                <Separator />

                {/* Description */}
                <div>
                  <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    About This Service
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {selectedService.description}
                  </p>
                </div>

                {/* Features */}
                {selectedService.features && selectedService.features.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                        What's Included
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {selectedService.features.map((feature, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border/50"
                          >
                            <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                            <span className="text-sm leading-snug">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <DialogFooter className="sm:justify-between gap-3 pt-6 border-t">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setShowServiceDialog(false)}
                >
                  Close
                </Button>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 font-semibold shadow-lg"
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