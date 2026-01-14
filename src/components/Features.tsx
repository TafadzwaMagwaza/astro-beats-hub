import { Shield, Zap, Headphones, Download, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";

const features = [
  {
    icon: Zap,
    title: "Instant Delivery",
    description: "Download your purchases immediately after checkout",
    details: "Get instant access to high-quality files right after payment",
    color: "from-yellow-500/20 to-orange-500/20",
    hoverColor: "group-hover:from-yellow-500/30 group-hover:to-orange-500/30",
    iconColor: "text-yellow-500",
  },
  {
    icon: Shield,
    title: "Licensed & Legal",
    description: "Clear licensing terms with every purchase",
    details: "Full commercial rights with transparent licensing agreements",
    color: "from-blue-500/20 to-cyan-500/20",
    hoverColor: "group-hover:from-blue-500/30 group-hover:to-cyan-500/30",
    iconColor: "text-blue-500",
  },
  {
    icon: Headphones,
    title: "Pro Services",
    description: "Custom production and mixing services available",
    details: "Professional mixing, mastering, and custom beat creation",
    color: "from-purple-500/20 to-pink-500/20",
    hoverColor: "group-hover:from-purple-500/30 group-hover:to-pink-500/30",
    iconColor: "text-purple-500",
  },
  {
    icon: Download,
    title: "Multiple Formats",
    description: "MP3, WAV, and stems available for every beat",
    details: "Choose from tagged MP3, untagged WAV, or full trackout stems",
    color: "from-green-500/20 to-emerald-500/20",
    hoverColor: "group-hover:from-green-500/30 group-hover:to-emerald-500/30",
    iconColor: "text-green-500",
  },
];

const additionalFeatures = [
  "Royalty-free music",
  "24/7 customer support",
  "Money-back guarantee",
  "Regular updates",
  "Exclusive releases",
  "Community access",
];

interface FeatureCardProps {
  feature: typeof features[0];
  index: number;
  isExpanded?: boolean;
  onToggle?: () => void;
}

const FeatureCard = ({ feature, index, isExpanded, onToggle }: FeatureCardProps) => {
  const Icon = feature.icon;
  
  return (
    <div
      className={cn(
        "group relative rounded-2xl border border-border bg-card p-6 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-2 animate-fade-in",
        isExpanded && "ring-2 ring-primary"
      )}
      style={{ animationDelay: `${index * 0.1}s` }}
      role="article"
      aria-labelledby={`feature-title-${index}`}
    >
      {/* Background Gradient */}
      <div
        className={cn(
          "absolute inset-0 rounded-2xl bg-gradient-to-br opacity-0 transition-opacity duration-500 group-hover:opacity-100",
          feature.color,
          feature.hoverColor
        )}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative z-10">
        {/* Icon Container */}
        <div className="mb-6 inline-flex">
          <div
            className={cn(
              "flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br transition-all duration-500 group-hover:scale-110 group-hover:rotate-6",
              feature.color
            )}
          >
            <Icon
              className={cn(
                "h-8 w-8 transition-all duration-500 group-hover:scale-110",
                feature.iconColor
              )}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Title */}
        <h3
          id={`feature-title-${index}`}
          className="text-xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors duration-300"
        >
          {feature.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {feature.description}
        </p>

        {/* Expandable Details */}
        {isExpanded && (
          <div className="animate-fade-in border-t border-border/50 pt-4 mt-4">
            <p className="text-sm text-muted-foreground mb-3">
              {feature.details}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="text-primary hover:text-primary/80 p-0 h-auto font-medium"
            >
              Learn more
              <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          </div>
        )}

        {/* Hover Indicator */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>

      {/* Click to expand (optional) */}
      {onToggle && (
        <button
          onClick={onToggle}
          className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-muted-foreground hover:text-primary"
          aria-label={isExpanded ? "Collapse details" : "Expand details"}
        >
          <ArrowRight
            className={cn(
              "h-4 w-4 transition-transform duration-300",
              isExpanded && "rotate-90"
            )}
          />
        </button>
      )}
    </div>
  );
};

const Features = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <section className="py-20 lg:py-28 relative overflow-hidden" aria-labelledby="features-heading">
      {/* Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16 max-w-3xl mx-auto animate-fade-in">
          <div className="inline-block mb-4 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
            Why Choose Us
          </div>
          <h2
            id="features-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text"
          >
            Everything You Need to Create
          </h2>
          <p className="text-lg text-muted-foreground">
            Professional tools and services designed for serious music creators
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-16">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              feature={feature}
              index={index}
              isExpanded={expandedIndex === index}
              onToggle={() => handleToggle(index)}
            />
          ))}
        </div>

        {/* Additional Features List */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-8 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            <h3 className="text-xl font-bold mb-6 text-center">
              Plus Many More Benefits
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {additionalFeatures.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 group cursor-default"
                  style={{ animationDelay: `${0.6 + index * 0.05}s` }}
                >
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Check className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center mt-12 animate-fade-in" style={{ animationDelay: '0.7s' }}>
          <Button
            size="lg"
            className="bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
          >
            Get Started Now
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Features;