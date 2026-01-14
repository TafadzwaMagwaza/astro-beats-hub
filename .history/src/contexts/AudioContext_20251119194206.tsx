import React, { createContext, useContext, useState } from "react";

// Define the shape of a Track
export interface Track {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  imageUrl?: string;
  price?: number;
}

// Define the shape of the Context
interface AudioContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  play: (track: Track) => void;
  pause: () => void;
  togglePlay: () => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const play = (track: Track) => {
    // If it's a different track, update it
    if (currentTrack?.id !== track.id) {
      setCurrentTrack(track);
    }
    setIsPlaying(true);
  };

  const pause = () => {
    setIsPlaying(false);
  };

  const togglePlay = () => {
    if (currentTrack) {
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <AudioContext.Provider value={{ currentTrack, isPlaying, play, pause, togglePlay }}>
      {children}
    </AudioContext.Provider>
  );
};

// Custom hook to use the audio context
export const useAudio = () => {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error("useAudio must be used within an AudioProvider");
  }
  return context;
};