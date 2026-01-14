import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, LogOut, Menu, X, Search, Download, FolderOpen } from "lucide-react";
import Cart from "./Cart";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const Header = () => {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  const handleHashNavigation = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
  if (href.includes('#')) {
    e.preventDefault();
    const [path, hash] = href.split('#');
    
    if (path === '/' && location.pathname === '/') {
      // Already on home page, just scroll to element
      const element = document.getElementById(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      // Navigate then scroll
      navigate(href);
      setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
    setMobileMenuOpen(false);
  }
};

  // Handle scroll effect for header styling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Authentication state management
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
      setMobileMenuOpen(false);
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
        "sticky top-0 z-50 w-full border-b transition-all duration-300",
        scrolled
          ? "border-border bg-background shadow-lg backdrop-blur-xl"
          : "border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
      )}
      role="banner"
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Desktop Navigation */}
          <div className="flex items-center gap-6 lg:gap-8">
            <Link
              to="/"
              className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent hover:opacity-80 transition-opacity duration-200"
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
                    "relative px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 hover:scale-105",
                    isActiveLink(link.href)
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  )}
                  aria-current={isActiveLink(link.href) ? "page" : undefined}
                >
                  {link.label}
                  {isActiveLink(link.href) && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
                  )}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  className={cn(
                    "relative px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 hover:scale-105",
                    isActiveLink("/admin")
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  )}
                  aria-current={isActiveLink("/admin") ? "page" : undefined}
                >
                  Admin
                  {isActiveLink("/admin") && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
                  )}
                </Link>
              )}
            </nav>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Search Button - Desktop */}
            <DropdownMenu open={searchOpen} onOpenChange={setSearchOpen}>
              <Button
                variant="ghost"
                size="icon"
                className="hidden sm:flex text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-200 hover:scale-110"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </Button>
              <DropdownMenuContent align="end" className="w-72 sm:w-80 p-0">
                <form onSubmit={handleSearch} className="p-3">
                  <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <Input
                      type="search"
                      placeholder="Search beats, kits, services..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-9"
                      autoFocus
                      aria-label="Search input"
                    />
                  </div>
                </form>
                <DropdownMenuSeparator className="my-0" />
                <div className="p-2 text-xs text-muted-foreground text-center">
                  Press Enter to search
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Cart - Desktop only */}
            {user && (
              <div className="hidden sm:block">
                <Cart />
              </div>
            )}

            {/* User Menu - Desktop */}
            {user ? (
              <DropdownMenu>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hidden sm:flex text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-200 hover:scale-110"
                  aria-label="User menu"
                >
                  <User className="h-5 w-5" />
                </Button>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5 text-sm font-medium truncate">
                    {user?.email}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => navigate("/my-downloads")}
                    className="cursor-pointer"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    My Downloads
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => navigate("/my-projects")}
                    className="cursor-pointer"
                  >
                    <FolderOpen className="mr-2 h-4 w-4" />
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
                className="hidden sm:flex text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-200 hover:scale-110"
                onClick={() => navigate("/auth")}
                aria-label="Sign in"
              >
                <User className="h-5 w-5" />
              </Button>
            )}

            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden text-muted-foreground hover:text-foreground transition-all duration-200"
                  aria-label="Toggle mobile menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent 
                side="right" 
                className="w-[280px] sm:w-[350px] flex flex-col"
                aria-label="Mobile navigation"
              >
                <SheetHeader>
                  <SheetTitle className="text-left text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    ASTROBEATS
                  </SheetTitle>
                </SheetHeader>

                {/* Mobile Search */}
                <form onSubmit={handleSearch} className="mt-4">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-md border border-input bg-background">
                    <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <Input
                      type="search"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-8 p-0"
                      aria-label="Mobile search input"
                    />
                  </div>
                </form>
                
                {/* Mobile Navigation Links */}
                <nav className="flex flex-col gap-1 mt-6 flex-1" role="navigation">
                  {navLinks.map((link) => (
                    <SheetClose asChild key={link.href}>
                      <Link
                        to={link.href}
                        className={cn(
                          "px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200",
                          isActiveLink(link.href)
                            ? "text-primary bg-primary/10"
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
                            ? "text-primary bg-primary/10"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                        )}
                        aria-current={isActiveLink("/admin") ? "page" : undefined}
                      >
                        Admin
                      </Link>
                    </SheetClose>
                  )}

                  <div className="my-4 border-t border-border" role="separator" aria-hidden="true" />

                  {/* User Section */}
                  {user ? (
                    <>
                      <div className="px-4 py-2 text-xs text-muted-foreground truncate">
                        {user?.email}
                      </div>
                      
                      {/* Mobile Cart Link */}
                      <SheetClose asChild>
                        <Link
                          to="/cart"
                          className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-all duration-200"
                        >
                          Cart
                        </Link>
                      </SheetClose>

                      <SheetClose asChild>
                        <Link
                          to="/my-downloads"
                          className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-all duration-200 flex items-center"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          My Downloads
                        </Link>
                      </SheetClose>
                      
                      <SheetClose asChild>
                        <Link
                          to="/my-projects"
                          className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-all duration-200 flex items-center"
                        >
                          <FolderOpen className="mr-2 h-4 w-4" />
                          My Projects
                        </Link>
                      </SheetClose>

                      <div className="mt-auto pt-4 border-t border-border">
                        <Button
                          variant="ghost"
                          className="w-full justify-start px-4 py-3 text-sm font-medium text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all duration-200"
                          onClick={handleLogout}
                        >
                          <LogOut className="mr-2 h-4 w-4" />
                          Logout
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="mt-auto">
                      <SheetClose asChild>
                        <Button
                          className="w-full transition-all duration-200 hover:scale-105"
                          onClick={() => navigate("/auth")}
                        >
                          <User className="mr-2 h-4 w-4" />
                          Sign In
                        </Button>
                      </SheetClose>
                    </div>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;