import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { User, LogOut, Menu, Download, Music, Disc, Mic2, ListMusic, ShieldCheck } from "lucide-react";
import Cart from "./Cart";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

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
      .single();
    
    setIsAdmin(!!data);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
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

  // Shared styling class for Dropdown Items (Orange hover, Dark text)
  const menuItemClass = "flex items-center gap-3 cursor-pointer p-3 mb-1 rounded-md focus:bg-orange-500 focus:text-white data-[highlighted]:bg-orange-500 data-[highlighted]:text-white transition-colors";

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
            
            {/* ============================== */}
            {/*      USER PROFILE DROPDOWN     */}
            {/* ============================== */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                
                <DropdownMenuContent 
                  align="end" 
                  className="w-64 p-2 bg-[#1A1F2C] border-[#2A2F3C] text-gray-100 shadow-xl rounded-lg"
                >
                  <DropdownMenuItem className={menuItemClass} onClick={() => navigate("/my-downloads")}>
                    <Download className="h-4 w-4" />
                    <span className="font-medium">My Downloads</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem className={menuItemClass} onClick={() => navigate("/my-projects")}>
                    <Music className="h-4 w-4" />
                    <span className="font-medium">Booked Studio Sessions</span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-gray-700" />

                  <DropdownMenuItem className={menuItemClass} onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    <span className="font-medium">Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground" onClick={() => navigate("/auth")}>
                <User className="h-5 w-5" />
              </Button>
            )}

            {/* ============================== */}
            {/*    MOBILE HAMBURGER DROPDOWN   */}
            {/* ============================== */}
            <div className="md:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                    <Menu className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                
                {/* Same Dark Styling as Profile Dropdown */}
                <DropdownMenuContent 
                  align="end" 
                  className="w-64 p-2 bg-[#1A1F2C] border-[#2A2F3C] text-gray-100 shadow-xl rounded-lg mt-2"
                >
                   <DropdownMenuItem className={menuItemClass} onClick={() => navigate("/#beats")}>
                    <ListMusic className="h-4 w-4" />
                    <span className="font-medium">Beats</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem className={menuItemClass} onClick={() => navigate("/sound-kits")}>
                    <Disc className="h-4 w-4" />
                    <span className="font-medium">Sound Kits</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem className={menuItemClass} onClick={() => navigate("/services")}>
                    <Mic2 className="h-4 w-4" />
                    <span className="font-medium">Studio Session</span>
                  </DropdownMenuItem>

                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator className="bg-gray-700" />
                      <DropdownMenuItem className={menuItemClass} onClick={() => navigate("/admin")}>
                        <ShieldCheck className="h-4 w-4 text-red-400" />
                        <span className="font-medium text-red-400 group-hover:text-white">Admin Dashboard</span>
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;