import BeatCard from "./BeatCard";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";

const mockBeats = [
  { id: "1", title: "Dark Nights", genre: "Trap", bpm: 140, key_signature: "F# Minor", price: 49.99, imageUrl: "" },
  { id: "2", title: "Summer Vibes", genre: "R&B", bpm: 85, key_signature: "C Major", price: 39.99, imageUrl: "" },
  { id: "3", title: "Hard Knox", genre: "Hip Hop", bpm: 95, key_signature: "E Minor", price: 44.99, imageUrl: "" },
  { id: "4", title: "Neon Dreams", genre: "Pop", bpm: 128, key_signature: "A Minor", price: 54.99, imageUrl: "" },
  { id: "5", title: "Street Legends", genre: "Drill", bpm: 145, key_signature: "G# Minor", price: 49.99, imageUrl: "" },
  { id: "6", title: "Melodic Flow", genre: "R&B", bpm: 75, key_signature: "D Major", price: 39.99, imageUrl: "" },
];

const BeatsGrid = () => {
  return (
    <section id="beats" className="py-20 bg-gradient-to-b from-background to-card">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-4xl font-bold mb-2">Latest Beats</h2>
            <p className="text-muted-foreground">Premium production-ready instrumentals</p>
          </div>
          <Button variant="outline" className="border-primary/30 hover:border-primary hover:bg-primary/10">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {mockBeats.map((beat) => (
            <BeatCard key={beat.id} {...beat} />
          ))}
        </div>

        <div className="text-center">
          <Button size="lg" variant="outline" className="border-primary/30 hover:border-primary hover:bg-primary/10">
            Load More Beats
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BeatsGrid;
