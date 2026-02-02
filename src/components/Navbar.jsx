import { Link, useLocation } from "wouter";
import { Search, ShoppingCart, Menu, X, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar({ onSearchChange, searchQuery, isAuthenticated, setIsAuthenticated }) {
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);

  const isAdmin = location.startsWith("/admin");
  
  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    if (setIsAuthenticated) {
      setIsAuthenticated(false);
    }
    setLocation("/");
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/categories", label: "Categories" },
    { href: "/projects", label: "Projects" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center space-x-2 hover-elevate active-elevate-2 rounded-md px-3 py-2 -ml-3 transition-colors hover:text-primary">
              <ShoppingCart className="h-6 w-6 text-primary" data-testid="icon-logo" />
              <span className="font-bold text-xl" data-testid="text-logo">ProjectMart</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1 flex-1 justify-center">
            {!isAdmin && navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <div
                  className={cn(
                    "px-4 py-2 rounded-md text-sm font-medium transition-colors hover-elevate active-elevate-2 relative",
                    location === link.href
                      ? "bg-accent text-accent-foreground"
                      : "text-foreground"
                  )}
                  data-testid={`link-${link.label.toLowerCase()}`}
                >
                  {link.label}
                  {location === link.href && (
                    <motion.div 
                      className="absolute bottom-0 left-0 h-0.5 bg-primary"
                      layoutId="underline"
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* Search Bar (Desktop) */}
          {!isAdmin && (
            <div className={cn(
              "hidden md:flex items-center transition-all duration-200",
              searchExpanded ? "w-96" : "w-64"
            )}>
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search projects..."
                  className="pl-10 pr-4"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onFocus={() => setSearchExpanded(true)}
                  onBlur={() => setSearchExpanded(false)}
                  data-testid="input-search"
                />
              </div>
            </div>
          )}

          {/* Admin Button */}
          <div className="hidden md:flex items-center space-x-2">
            {!isAdmin ? (
              <Link href="/admin/login">
                <Button variant="ghost" size="sm" data-testid="button-admin-login">
                  <User className="h-4 w-4 mr-2" />
                  Admin
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/">
                  <Button variant="ghost" size="sm" data-testid="button-exit-admin">
                    Exit Admin
                  </Button>
                </Link>
                {isAuthenticated && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleLogout}
                    data-testid="button-logout"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                )}
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden hover-elevate active-elevate-2 rounded-md p-2"
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden border-t bg-background absolute left-0 right-0"
          >
            <div className="px-4 pt-4 pb-4 space-y-3">
              {/* Mobile Search */}
              {!isAdmin && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search projects..."
                    className="pl-10 pr-4 w-full transition-all duration-200 focus:ring-2 focus:ring-primary"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    data-testid="input-search-mobile"
                  />
                </div>
              )}

              {/* Mobile Nav Links */}
              {!isAdmin && navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <div
                    className={cn(
                      "block px-4 py-2 rounded-md text-sm font-medium hover-elevate active-elevate-2 transition-colors",
                      location === link.href
                        ? "bg-accent text-accent-foreground"
                        : "text-foreground"
                    )}
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid={`link-mobile-${link.label.toLowerCase()}`}
                  >
                    {link.label}
                  </div>
                </Link>
              ))}

              {/* Mobile Admin Button */}
              {!isAdmin ? (
                <Link href="/admin/login">
                  <Button
                    variant="outline"
                    className="w-full justify-start transition-colors hover:bg-accent"
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="button-mobile-admin-login"
                  >
                    <User className="h-4 w-4 mr-2" />
                    Admin Login
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/">
                    <Button
                      variant="outline"
                      className="w-full transition-colors hover:bg-accent"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="button-mobile-exit-admin"
                    >
                      Exit Admin
                    </Button>
                  </Link>
                  {isAuthenticated && (
                    <Button 
                      variant="outline" 
                      className="w-full mt-2 transition-colors hover:bg-accent"
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      data-testid="button-mobile-logout"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </Button>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
