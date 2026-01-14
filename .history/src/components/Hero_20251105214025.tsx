import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Play, Sparkles, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const [imgError, setImgError] = useState(false);
  const navigate = useNavigate();

  return (
    <section 
      className="relative min-h-[90vh] flex items-center overflow-hidden"
      aria-label="Hero section"
    >
      {/* Background with overlay */}
      <div className="absolute inset-0 z-0">
        {!imgError ? (
          <img 
            src="/trxll.jpg"
            alt="Professional music production studio setup" 
            className="w-full h-full object-cover opacity-70" // Increased from 40% to 70%
            loading="eager"
            onError={() => {
              console.error('Hero background image failed to load');
              setImgError(true);
            }}
            onLoad={() => console.log('Hero background loaded')}
          />
        ) : (
          // Fallback gradient if image fails to load
          <div className="w-full h-full bg-gradient-to-br from-primary/10 via-accent/10 to-primary/10" />
        )}
        
        {/* Gradient Overlays - Reduced opacity for clearer image */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/60 to-background/90"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-background/50 via-transparent to-background/50"></div>
        
        {/* Add a subtle vignette effect instead of heavy radial gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_20%,_hsl(var(--background)/_0.7)_100%)]"></div>
        
        {/* Optional: Add a subtle dark overlay for better text contrast */}
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
        <div className="max-w-4xl">
          {/* Badge with stronger backdrop for readability */}
          <div 
            className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-background/80 border border-primary/30 backdrop-blur-md text-primary text-sm font-medium animate-fade-in hover:bg-background/90 transition-all duration-300 cursor-default shadow-xl"
            style={{ animationDelay: '0.1s' }}
          >
            <Sparkles className="w-4 h-4 animate-pulse" />
            Premium Production Music
          </div>

          {/* Heading with text shadow for better readability */}
          <h1 
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-[1.1] animate-fade-in drop-shadow-2xl"
            style={{ 
              animationDelay: '0.2s',
              textShadow: '0 2px 20px rgba(0, 0, 0, 0.5)' 
            }}
          >
            Elevate Your Sound with{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]">
                Pro Beats
              </span>
              <span className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-accent/30 to-primary/30 blur-2xl -z-10 animate-pulse"></span>
            </span>
          </h1>

          {/* Description with better background for readability */}
          <p 
            className="text-lg sm:text-xl text-foreground/90 mb-10 leading-relaxed max-w-2xl animate-fade-in bg-background/30 backdrop-blur-sm p-4 rounded-lg"
            style={{ 
              animationDelay: '0.3s',
              textShadow: '0 1px 10px rgba(0, 0, 0, 0.3)'
            }}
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
              onClick={() => {
                const beatsSection = document.getElementById('beats');
                beatsSection?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group bg-gradient-to-r from-primary to-accent hover:opacity-90 hover:scale-105 transition-all duration-300 text-base sm:text-lg px-8 py-6 shadow-xl hover:shadow-2xl hover:shadow-primary/50"
            >
              <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
              Browse Beats
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              onClick={() => navigate('/services')}
              className="group text-base sm:text-lg px-8 py-6 border-primary/50 bg-background/60 hover:border-primary hover:bg-background/80 transition-all duration-300 hover:scale-105 backdrop-blur-md"
            >
              View Services
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          {/* Stats with stronger backdrop */}
          <div 
            className="flex flex-wrap gap-8 mt-12 pt-8 border-t border-primary/20 animate-fade-in bg-background/40 backdrop-blur-md p-6 rounded-lg"
            style={{ animationDelay: '0.5s' }}
          >
            <div className="group cursor-default">
              <div className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
                500+
              </div>
              <div className="text-sm text-foreground/80 font-medium">Premium Beats</div>
            </div>
            <div className="group cursor-default">
              <div className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
                10k+
              </div>
              <div className="text-sm text-foreground/80 font-medium">Happy Artists</div>
            </div>
            <div className="group cursor-default">
              <div className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
                24/7
              </div>
              <div className="text-sm text-foreground/80 font-medium">Instant Access</div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated gradient orbs - reduced opacity */}
      <div 
        className="absolute top-10 sm:top-20 right-10 sm:right-20 w-48 sm:w-72 h-48 sm:h-72 bg-primary/10 rounded-full blur-3xl animate-float opacity-30"
        aria-hidden="true"
      ></div>
      <div 
        className="absolute bottom-10 sm:bottom-20 left-10 sm:left-20 w-64 sm:w-96 h-64 sm:h-96 bg-accent/10 rounded-full blur-3xl animate-float-delayed opacity-30"
        aria-hidden="true"
      ></div>
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse opacity-20"
        aria-hidden="true"
      ></div>

      {/* Particle effect overlay */}
      <div className="absolute inset-0 z-[1] opacity-20" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full animate-ping"></div>
        <div className="absolute top-3/4 right-1/4 w-2 h-2 bg-accent rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 right-1/3 w-2 h-2 bg-primary rounded-full animate-ping" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Bottom fade to content */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-[1]"></div>
    </section>
  );
};

export default Hero;