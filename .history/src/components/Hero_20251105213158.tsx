import { Button } from "@/components/ui/button";
import { Play, Sparkles } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";

const Hero = () => {
  return (
    <section 
      className="relative min-h-[85vh] flex items-center overflow-hidden"
      aria-label="Hero section"
    >
      {/* Background with overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={heroBg} 
          alt="Professional music production studio setup" 
          className="w-full h-full object-cover opacity-30"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background/80"></div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
        <div className="max-w-4xl">
          {/* Badge */}
          <div 
            className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm text-primary text-sm font-medium animate-fade-in hover:bg-primary/15 transition-colors cursor-default"
            style={{ animationDelay: '0.1s' }}
          >
            <Sparkles className="w-4 h-4" />
            Premium Production Music
          </div>

          {/* Heading */}
          <h1 
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-[1.1] animate-fade-in"
            style={{ animationDelay: '0.2s' }}
          >
            Elevate Your Sound with{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]">
                Pro Beats
              </span>
              <span className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 blur-lg -z-10 animate-pulse"></span>
            </span>
          </h1>

          {/* Description */}
          <p 
            className="text-lg sm:text-xl text-muted-foreground mb-10 leading-relaxed max-w-2xl animate-fade-in"
            style={{ animationDelay: '0.3s' }}
          >
            Discover exclusive, high-quality beats and sound kits crafted by Astrobeats. 
            From hard-hitting trap to melodic vibes, find the perfect sound for your next hit.
          </p>

          {/* CTA Buttons */}
          <div 
            className="flex flex-col sm:flex-row flex-wrap gap-4 animate-fade-in"
            style={{ animationDelay: '0.4s' }}
          >
            <Button 
              size="lg" 
              className="group bg-gradient-to-r from-primary to-accent hover:opacity-90 hover:scale-105 transition-all duration-300 text-base sm:text-lg px-8 py-6 shadow-lg hover:shadow-primary/50"
            >
              <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
              Browse Beats
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-base sm:text-lg px-8 py-6 border-primary/30 hover:border-primary hover:bg-primary/10 transition-all duration-300 hover:scale-105"
            >
              View Services
            </Button>
          </div>

          {/* Stats */}
          <div 
            className="flex flex-wrap gap-8 mt-12 pt-8 border-t border-primary/10 animate-fade-in"
            style={{ animationDelay: '0.5s' }}
          >
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-primary">500+</div>
              <div className="text-sm text-muted-foreground">Premium Beats</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-primary">10k+</div>
              <div className="text-sm text-muted-foreground">Happy Artists</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-primary">24/7</div>
              <div className="text-sm text-muted-foreground">Instant Access</div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated gradient orbs */}
      <div 
        className="absolute top-10 sm:top-20 right-10 sm:right-20 w-48 sm:w-72 h-48 sm:h-72 bg-primary/20 rounded-full blur-3xl animate-float opacity-60"
        aria-hidden="true"
      ></div>
      <div 
        className="absolute bottom-10 sm:bottom-20 left-10 sm:left-20 w-64 sm:w-96 h-64 sm:h-96 bg-accent/20 rounded-full blur-3xl animate-float-delayed opacity-60"
        aria-hidden="true"
      ></div>
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse"
        aria-hidden="true"
      ></div>
    </section>
  );
};

export default Hero;