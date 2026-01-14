import { Shield, Zap, Headphones, Download } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Instant Delivery",
    description: "Download your purchases immediately after checkout"
  },
  {
    icon: Shield,
    title: "Licensed & Legal",
    description: "Clear licensing terms with every purchase"
  },
  {
    icon: Headphones,
    title: "Pro Services",
    description: "Custom production and mixing services available"
  },
  {
    icon: Download,
    title: "Multiple Formats",
    description: "MP3, WAV, and stems available for every beat"
  }
];

const Features = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="text-center animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 mb-4">
                <feature.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
