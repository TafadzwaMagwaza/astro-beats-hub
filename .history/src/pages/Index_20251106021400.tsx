import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import BeatsGrid from "@/components/BeatsGrid";
import AudioPlayer from "@/components/AudioPlayer";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <BeatsGrid id={""} title={""} price={0} />
        <Features />
        
      </main>
      <Footer />
      <AudioPlayer />
    </div>
  );
};

export default Index;