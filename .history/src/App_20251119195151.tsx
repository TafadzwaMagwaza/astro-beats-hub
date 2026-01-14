import { Toaster as AppToaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// UPDATE: Changed path from "./context/AudioContext" to "./AudioContext"
// If your file is in 'src/components', change this to: "./components/AudioContext"
import { AudioProvider } from "./AudioContext"; 

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import SoundKits from "./pages/SoundKits";
import Services from "./pages/Services";
import BookService from "./pages/BookService";
import Checkout from "./pages/Checkout";
import PaymentSuccess from "./pages/PaymentSuccess";
import Admin from "./pages/Admin";
import MyDownloads from "./pages/MyDownloads";
import MyProjects from "./pages/MyProjects";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      {/* Wrap the application in AudioProvider */}
      <AudioProvider>
        {/* Toast Providers */}
        <AppToaster />
        <SonnerToaster position="top-right" richColors />

        {/* Router */}
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/sound-kits" element={<SoundKits />} />
            <Route path="/services" element={<Services />} />
            <Route path="/book-service/:serviceId" element={<BookService />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/my-downloads" element={<MyDownloads />} />
            <Route path="/my-projects" element={<MyProjects />} />
            <Route path="/admin" element={<Admin />} />
            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AudioProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;