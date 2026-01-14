import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, LogOut, Menu, X, Search } from "lucide-react";
import Cart from "./Cart";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const Header = () => {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [imgError, setImgError] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Try different import methods
  // Option 1: Direct import (current method)
  let headerBg;
  try {
    headerBg = new URL('@/assets/trxll.jpg', import.meta.url).href;
  } catch {
    // Option 2: Fallback to require if available
    try {
      headerBg = require('@/assets/trxll.jpg');
    } catch {
      // Option 3: Use public folder
      headerBg = '/trxll.jpg';
    }
  }

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
      .maybeSingle();
    
    setIsAdmin(!!data);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMobileMenuOpen(false);
    navigate("/");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const isActiveLink = (path: string) => {
    if (path === "/#beats") {
      return location.pathname === "/" && location.hash === "#beats";
    }
    return location.pathname === path;
  };

  const navLinks = [
    { href: "/#beats", label: "Beats" },
    { href: "/sound-kits", label: "Sound Kits" },
    { href: "/services", label: "Services" },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b transition-all duration-300 relative",
        scrolled
          ? "border-border shadow-lg"
          : "border-border/40"
      )}
      role="banner"
    >
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {!imgError ? (
          <img 
            src="/trxll.jpg"
            alt="" 
            onError={(e) => {
              console.error('Image failed to load:', e);
              setImgError(true);
            }}
            onLoad={() => console.log('Image loaded successfully')}
            className={cn(
              "w-full h-full object-cover transition-all duration-500",
              scrolled ? "opacity-20" : "opacity-50"
            )}
            aria-hidden="true"
          />
        ) : (
          // Fallback gradient if image fails
          <div className="w-full h-full bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10" />
        )}
        
        <div className={cn(
          "absolute inset-0 transition-all duration-500",
          scrolled 
            ? "bg-background/95 backdrop-blur-xl" 
            : "bg-background/80 backdrop-blur-md"
        )} />
        
        {/* Gradient Overlay for better text contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-background/50 via-transparent to-background/50" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-6 lg:gap-8">
            <Link
              to="/"
              className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent hover:opacity-80 transition-opacity duration-200 drop-shadow-lg"
              aria-label="Astrobeats Home"
            >
              ASTROBEATS
            </Link>

            {/* Desktop Navigation */}
            <nav 
              className="hidden md:flex items-center gap-1" 
              aria-label="Main navigation"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={cn(
                    "px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 hover:scale-105 backdrop-blur-sm",
                    isActiveLink(link.href)
                      ? "text-primary bg-primary/20 shadow-lg border border-primary/30"
                      : "text-foreground/90 hover:text-foreground hover:bg-accent/50 hover:shadow-md"
                  )}
                  aria-current={isActiveLink(link.href) ? "page" : undefined}
                >
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  className={cn(
                    "px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 hover:scale-105 backdrop-blur-sm",
                    isActiveLink("/admin")
                      ? "text-primary bg-primary/20 shadow-lg border border-primary/30"
                      : "text-foreground/90 hover:text-foreground hover:bg-accent/50 hover:shadow-md"
                  )}
                  aria-current={isActiveLink("/admin") ? "page" : undefined}
                >
                  Admin
                </Link>
              )}
            </nav>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Search Button */}
            <DropdownMenu open={searchOpen} onOpenChange={setSearchOpen}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-foreground/80 hover:text-foreground hover:bg-accent/50 transition-all duration-200 hover:scale-110 backdrop-blur-sm"
                  aria-label="Search"
                >
                  <Search className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72 sm:w-80 p-0 backdrop-blur-xl bg-background/95">
                <form onSubmit={handleSearch} className="p-3">
                  <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Search beats, kits, services..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                      autoFocus
                      aria-label="Search input"
                    />
                  </div>
                </form>
                <DropdownMenuSeparator className="my-0" />
                <div className="p-2 text-xs text-muted-foreground">
                  Press Enter to search
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Cart (only when logged in) */}
            {user && (
              <div className="hidden sm:block">
                <Cart />
              </div>
            )}

            {/* User Menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-foreground/80 hover:text-foreground hover:bg-accent/50 transition-all duration-200 hover:scale-110 backdrop-blur-sm"
                    aria-label="User menu"
                  >
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 backdrop-blur-xl bg-background/95">
                  <div className="px-2 py-1.5 text-sm font-medium truncate">
                    {user?.email}
                  </div>
                  <DropdownMenuSeparator />
                  {user && (
                    <div className="sm:hidden">
                      <DropdownMenuItem onClick={() => navigate("/cart")}>
                        Cart
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </div>
                  )}
                  <DropdownMenuItem 
                    onClick={() => navigate("/my-downloads")}
                    className="cursor-pointer"
                  >
                    My Downloads
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => navigate("/my-projects")}
                    className="cursor-pointer"
                  >
                    My Projects
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="hidden sm:flex text-foreground/80 hover:text-foreground hover:bg-accent/50 transition-all duration-200 hover:scale-110 backdrop-blur-sm"
                onClick={() => navigate("/auth")}
                aria-label="Sign in"
              >
                <User className="h-5 w-5" />
              </Button>
            )}

            {/* Mobile Menu Toggle */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden text-foreground/80 hover:text-foreground transition-all duration-200 backdrop-blur-sm"
                  aria-label="Toggle mobile menu"
                >
                  {mobileMenuOpen ? (
                    <X className="h-5 w-5 transition-transform duration-200" />
                  ) : (
                    <Menu className="h-5 w-5 transition-transform duration-200" />
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent 
                side="right" 
                className="w-[280px] sm:w-[350px] backdrop-blur-xl bg-background/95"
                aria-label="Mobile navigation"
              >
                <SheetHeader>
                  <SheetTitle className="text-left text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    ASTROBEATS
                  </SheetTitle>
                </SheetHeader>
                
                <nav className="flex flex-col gap-1 mt-8" role="navigation">
                  {navLinks.map((link) => (
                    <SheetClose asChild key={link.href}>
                      <Link
                        to={link.href}
                        className={cn(
                          "px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200",
                          isActiveLink(link.href)
                            ? "text-primary bg-primary/10 border border-primary/30"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                        )}
                        aria-current={isActiveLink(link.href) ? "page" : undefined}
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  ))}
                  
                  {isAdmin && (
                    <SheetClose asChild>
                      <Link
                        to="/admin"
                        className={cn(
                          "px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200",
                          isActiveLink("/admin")
                            ? "text-primary bg-primary/10 border border-primary/30"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                        )}
                        aria-current={isActiveLink("/admin") ? "page" : undefined}
                      >
                        Admin
                      </Link>
                    </SheetClose>
                  )}

                  <div className="my-4 border-t border-border" role="separator" />

                  {user ? (
                    <>
                      <div className="px-4 py-2 text-xs text-muted-foreground truncate">
                        {user?.email}
                      </div>
                      <SheetClose asChild>
                        <Link
                          to="/my-downloads"
                          className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-all duration-200"
                        >
                          My Downloads
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link
                          to="/my-projects"
                          className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-all duration-200"
                        >
                          My Projects
                        </Link>
                      </SheetClose>
                      <Button
                        variant="ghost"
                        className="justify-start px-4 py-3 text-sm font-medium text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all duration-200"
                        onClick={handleLogout}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </Button>
                    </>
                  ) : (
                    <SheetClose asChild>
                      <Button
                        className="w-full transition-all duration-200 hover:scale-105"
                        onClick={() => navigate("/auth")}
                      >
                        <User className="mr-2 h-4 w-4" />
                        Sign In
                      </Button>
                    </SheetClose>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Bottom gradient accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent z-10" />
    </header>
  );
};

export default Header;