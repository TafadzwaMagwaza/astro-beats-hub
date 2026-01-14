import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import BeatsGrid from "@/components/BeatsGrid";
import AudioPlayer from "@/components/AudioPlayer";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col pb-24">
      <Header />
      <main className="flex-1">
        <Hero />
        <Features />
        <BeatsGrid />
      </main>
      <AudioPlayer />
    </div>
  );
};

export default Index;
