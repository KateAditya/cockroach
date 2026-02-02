import { Link, useLocation } from "wouter";
import { Search, ShoppingCart, Menu, X, User, LogOut, ChevronDown, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { useCart } from "@/contexts/CartContext";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

export default function Navbar({ onSearchChange, searchQuery, isAuthenticated, setIsAuthenticated }) {
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [moreCategoriesOpen, setMoreCategoriesOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { cartCount, isAuthenticated: isCustomerAuth } = useCart();

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Optimized theme toggle - instant change without transitions
  const handleThemeToggle = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const isAdmin = location.startsWith("/admin");

  // Fetch categories for navbar
  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    enabled: !isAdmin,
  });

  // Fetch site settings for logo and name
  const { data: siteSettings } = useQuery({
    queryKey: ["/api/site-settings"],
  });

  // Sort categories by priority (higher first), then by name
  const sortedCategories = [...categories].sort((a, b) => {
    const priorityA = a.priority || 0;
    const priorityB = b.priority || 0;
    if (priorityA !== priorityB) {
      return priorityB - priorityA; // Higher priority first
    }
    return (a.name || '').localeCompare(b.name || '');
  });

  // Show first 6 categories in navbar, rest in "More Categories"
  const visibleCategories = sortedCategories.slice(0, 6);
  const moreCategories = sortedCategories.slice(6);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    if (setIsAuthenticated) {
      setIsAuthenticated(false);
    }
    setLocation("/");
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/projects", label: "Products" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-zinc-950/95 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/90 border-b border-zinc-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo - Responsive sizing */}
          <Link href="/">
            <div className="flex items-center space-x-2 hover:opacity-90 rounded-md px-2 md:px-3 py-2 -ml-2 md:-ml-3 transition-opacity">
              {siteSettings?.logoUrl ? (
                <>
                  <img
                    src={siteSettings.logoUrl}
                    alt={siteSettings.siteName || "Logo"}
                    className="h-10 w-auto md:h-12 lg:h-14 max-w-[180px] md:max-w-[220px] lg:max-w-[280px] object-contain"
                    data-testid="img-logo"
                  />
                </>
              ) : (
                <>
                  <ShoppingCart className="h-5 w-5 md:h-6 md:w-6 text-red-500" data-testid="icon-logo" />
                  <span className="font-bold text-lg md:text-xl truncate max-w-[120px] md:max-w-none text-white" data-testid="text-logo">
                    {siteSettings?.siteName || "KILLMAX"}
                  </span>
                </>
              )}
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1 flex-1 justify-center">
            {!isAdmin && (
              <>
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    <div
                      className={cn(
                        "px-4 py-2 rounded-md text-sm font-medium transition-colors relative",
                        location === link.href
                          ? "bg-red-600/10 text-red-500"
                          : "text-gray-300 hover:text-white hover:bg-zinc-800/50"
                      )}
                      data-testid={`link-${link.label.toLowerCase()}`}
                    >
                      {link.label}
                      {location === link.href && (
                        <motion.div
                          className="absolute bottom-0 left-0 h-0.5 bg-red-500"
                          layoutId="underline"
                          initial={{ width: 0 }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 0.3 }}
                        />
                      )}
                    </div>
                  </Link>
                ))}

                {/* Categories - Show first 6 */}
                {visibleCategories.map((category) => {
                  const hasSubcategories = category.subcategories && category.subcategories.length > 0;

                  if (hasSubcategories) {
                    return (
                      <HoverCard key={category.id} openDelay={200} closeDelay={100}>
                        <HoverCardTrigger asChild>
                          <div
                            className={cn(
                              "px-4 py-2 rounded-md text-sm font-medium transition-colors hover-elevate active-elevate-2 relative flex items-center gap-1 cursor-pointer",
                              location === `/category/${category.id}`
                                ? "bg-accent text-accent-foreground"
                                : "text-foreground"
                            )}
                            data-testid={`link-category-${category.id}`}
                            onClick={() => setLocation(`/category/${category.id}`)}
                          >
                            {category.name}
                            <ChevronDown className="h-3 w-3" />
                            {location === `/category/${category.id}` && (
                              <motion.div
                                className="absolute bottom-0 left-0 h-0.5 bg-primary"
                                layoutId="underline"
                                initial={{ width: 0 }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 0.3 }}
                              />
                            )}
                          </div>
                        </HoverCardTrigger>
                        <HoverCardContent className="w-64 p-2" side="bottom" align="start">
                          <div className="space-y-1">
                            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase">
                              {category.name}
                            </div>
                            {category.subcategories.map((subcategory) => (
                              <div
                                key={subcategory.id}
                                onClick={() => {
                                  setLocation(`/category/${subcategory.id}`);
                                  setMoreCategoriesOpen(false);
                                }}
                                className={cn(
                                  "px-3 py-2 rounded-md text-sm transition-colors hover:bg-accent cursor-pointer",
                                  location === `/category/${subcategory.id}`
                                    ? "bg-accent text-accent-foreground"
                                    : "text-foreground"
                                )}
                                data-testid={`link-subcategory-${subcategory.id}`}
                              >
                                {subcategory.name}
                              </div>
                            ))}
                          </div>
                        </HoverCardContent>
                      </HoverCard>
                    );
                  }

                  return (
                    <Link key={category.id} href={`/category/${category.id}`}>
                      <div
                        className={cn(
                          "px-4 py-2 rounded-md text-sm font-medium transition-colors hover-elevate active-elevate-2 relative",
                          location === `/category/${category.id}`
                            ? "bg-accent text-accent-foreground"
                            : "text-foreground"
                        )}
                        data-testid={`link-category-${category.id}`}
                      >
                        {category.name}
                        {location === `/category/${category.id}` && (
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
                  );
                })}

                {/* More Categories Dropdown */}
                {moreCategories.length > 0 && (
                  <DropdownMenu open={moreCategoriesOpen} onOpenChange={setMoreCategoriesOpen}>
                    <DropdownMenuTrigger asChild>
                      <div
                        className={cn(
                          "px-4 py-2 rounded-md text-sm font-medium transition-colors hover-elevate active-elevate-2 cursor-pointer flex items-center gap-1",
                          moreCategoriesOpen
                            ? "bg-accent text-accent-foreground"
                            : "text-foreground"
                        )}
                        data-testid="link-more-categories"
                      >
                        More Categories
                        <ChevronDown className={cn("h-4 w-4 transition-transform", moreCategoriesOpen && "rotate-180")} />
                      </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 max-h-96 overflow-y-auto">
                      {moreCategories.map((category) => (
                        <DropdownMenuItem key={category.id} asChild>
                          <Link
                            href={`/category/${category.id}`}
                            onClick={() => setMoreCategoriesOpen(false)}
                            className="cursor-pointer"
                          >
                            {category.name}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </>
            )}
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
                  className="pl-10 pr-4 bg-zinc-900 border-red-900/50 focus-visible:ring-red-600 focus-visible:border-red-600 rounded-full"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onFocus={() => setSearchExpanded(true)}
                  onBlur={() => setSearchExpanded(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchQuery.trim()) {
                      setLocation('/projects');
                    }
                  }}
                  data-testid="input-search"
                />
              </div>
            </div>
          )}

          {/* Theme Toggle, Cart & Admin Button */}
          <div className="hidden md:flex items-center space-x-2">
            {/* Cart Icon (only show for non-admin pages) */}
            {!isAdmin && (
              <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative" data-testid="button-cart">
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <Badge
                      className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                      variant="destructive"
                    >
                      {cartCount > 99 ? '99+' : cartCount}
                    </Badge>
                  )}
                </Button>
              </Link>
            )}

            {/* Dark Mode Toggle */}
            {mounted && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleThemeToggle}
                className="h-9 w-9 p-0 relative"
                data-testid="button-theme-toggle"
                aria-label="Toggle theme"
              >
                <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform duration-200 dark:-rotate-90 dark:scale-0 absolute" />
                <Moon className="h-4 w-4 rotate-90 scale-0 transition-transform duration-200 dark:rotate-0 dark:scale-100 absolute" />
                <span className="sr-only">Toggle theme</span>
              </Button>
            )}
            {!isAdmin ? (
              <>
                {/* Customer Profile or Login */}
                {localStorage.getItem('customerToken') ? (
                  <Link href="/profile">
                    <Button variant="ghost" size="sm" data-testid="button-customer-profile">
                      <User className="h-4 w-4 mr-2" />
                      {localStorage.getItem('customerName') || 'Profile'}
                    </Button>
                  </Link>
                ) : (
                  <Link href="/login">
                    <Button variant="default" size="sm" data-testid="button-customer-login">
                      <User className="h-4 w-4 mr-2" />
                      Login
                    </Button>
                  </Link>
                )}
                {/* Admin Link (small) */}
                <Link href="/admin/login">
                  <Button variant="ghost" size="sm" className="text-xs" data-testid="button-admin-login">
                    Admin
                  </Button>
                </Link>
              </>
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
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchQuery.trim()) {
                        setLocation('/projects');
                        setMobileMenuOpen(false);
                      }
                    }}
                    data-testid="input-search-mobile"
                  />
                </div>
              )}

              {/* Mobile Nav Links */}
              {!isAdmin && (
                <>
                  {navLinks.map((link) => (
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

                  {/* Mobile Categories */}
                  {sortedCategories.length > 0 && (
                    <div className="px-4 py-2">
                      <div className="text-xs font-semibold text-muted-foreground uppercase mb-2">Categories</div>
                      <div className="space-y-1">
                        {sortedCategories.map((category) => (
                          <Link key={category.id} href={`/category/${category.id}`}>
                            <div
                              className={cn(
                                "block px-4 py-2 rounded-md text-sm font-medium hover-elevate active-elevate-2 transition-colors",
                                location === `/category/${category.id}`
                                  ? "bg-accent text-accent-foreground"
                                  : "text-foreground"
                              )}
                              onClick={() => setMobileMenuOpen(false)}
                              data-testid={`link-mobile-category-${category.id}`}
                            >
                              {category.name}
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Mobile Theme Toggle & Admin Button */}
              <div className="space-y-2">
                {/* Mobile Dark Mode Toggle */}
                {mounted && (
                  <Button
                    variant="outline"
                    className="w-full justify-start transition-colors hover:bg-accent"
                    onClick={handleThemeToggle}
                    data-testid="button-mobile-theme-toggle"
                  >
                    {theme === "dark" ? (
                      <>
                        <Sun className="h-4 w-4 mr-2" />
                        Light Mode
                      </>
                    ) : (
                      <>
                        <Moon className="h-4 w-4 mr-2" />
                        Dark Mode
                      </>
                    )}
                  </Button>
                )}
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
