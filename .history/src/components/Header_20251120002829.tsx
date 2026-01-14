import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { User, LogOut, Menu, X } from "lucide-react";
import Cart from "./Cart";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    checkUser();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        checkAdminStatus(session.user.id);
      } else {
        setIsAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Close mobile menu whenever route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    if (user) {
      checkAdminStatus(user.id);
    }
  };

  const checkAdminStatus = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .single();
    
    setIsAdmin(!!data);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsMobileMenuOpen(false);
    navigate("/");
  };

  const NavLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
    <Link 
      to={to} 
      className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors py-2 md:py-0"
    >
      {children}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          
          {/* Left Side: Logo & Desktop Nav */}
          <div className="flex items-center gap-8">
            <Link to="/" className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent whitespace-nowrap">
              ASTROBEATS
            </Link>
            
            {/* Desktop Navigation - Hidden on Mobile */}
            <nav className="hidden md:flex items-center gap-6">
              <NavLink to="/#beats">Beats</NavLink>
              <NavLink to="/sound-kits">Sound Kits</NavLink>
              <NavLink to="/services">Studio Session</NavLink>
              {isAdmin && <NavLink to="/admin">Admin</NavLink>}
            </nav>
          </div>
          
          {/* Right Side: Cart, Profile, Mobile Toggle */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Cart is visible on all devices */}
            {user && <Cart />}
            
            {/* User Dropdown */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={() => navigate("/my-downloads")}>
                    My Downloads
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/my-projects")}>
                   Booked Studio Sessions 
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground" onClick={() => navigate("/auth")}>
                <User className="h-5 w-5" />
              </Button>
            )}

            {/* Mobile Menu Toggle Button - Only visible on small screens */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden text-muted-foreground"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Menu - Expands when open */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background animate-in slide-in-from-top-5 fade-in duration-200">
            <nav className="flex flex-col p-4 space-y-4 pb-6">
              <Link 
                to="/#beats" 
                className="text-lg font-medium text-foreground/80 hover:text-primary"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Beats
              </Link>
              <Link 
                to="/sound-kits" 
                className="text-lg font-medium text-foreground/80 hover:text-primary"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Sound Kits
              </Link>
              <Link 
                to="/services" 
                className="text-lg font-medium text-foreground/80 hover:text-primary"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Studio Session
              </Link>
              {isAdmin && (
                <Link 
                  to="/admin" 
                  className="text-lg font-medium text-red-500 hover:text-red-600"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Admin Dashboard
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;