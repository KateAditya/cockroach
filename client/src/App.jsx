import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import { CartProvider } from "@/contexts/CartContext";
import Navbar from "@/components/Navbar";
import { useSiteSettings } from "@/hooks/use-site-settings";

import Home from "@/pages/Home";
import Categories from "@/pages/Categories";
import Projects from "@/pages/Projects";
import ProjectDetail from "@/pages/ProjectDetail";
import CategoryDetail from "@/pages/CategoryDetail";
import Checkout from "@/pages/Checkout";
import ThankYou from "@/pages/ThankYou";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminProjects from "@/pages/AdminProjects";
import AdminProjectNew from "@/pages/AdminProjectNew";
import AdminProjectEdit from "@/pages/AdminProjectEdit";
import AdminOrders from "@/pages/AdminOrders";
import AdminCategories from "@/pages/AdminCategories";
import AdminReviews from "@/pages/AdminReviews";
import AdminSiteSettings from "@/pages/AdminSiteSettings";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsConditions from "@/pages/TermsConditions";
import Contact from "@/pages/Contact";
import About from "@/pages/About";
import Login from "@/pages/Login";
import LoginCallback from "@/pages/LoginCallback";
import CustomerProfile from "@/pages/CustomerProfile";
import Cart from "@/pages/Cart";
import NotFound from "@/pages/not-found.jsx";
import Footer from "@/components/Footer";
import Blog from "@/pages/Blog";
import Cookies from "@/pages/Cookies";

// Protected Route Component
function ProtectedRoute({ component: Component, ...rest }) {
  const [, setLocation] = useLocation();
  const isAuthenticated = localStorage.getItem("adminToken") !== null;

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/admin/login");
    }
  }, [isAuthenticated, setLocation]);

  return isAuthenticated ? <Component {...rest} /> : null;
}

function Router({ searchQuery, onSearchChange, isAuthenticated }) {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/categories" component={Categories} />
      <Route path="/projects">
        {() => <Projects searchQuery={searchQuery} />}
      </Route>
      <Route path="/project/:id" component={ProjectDetail} />
      <Route path="/category/:id" component={CategoryDetail} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/checkout/:id" component={Checkout} />
      <Route path="/thank-you/:id" component={ThankYou} />

      {/* Legal & Info Pages */}
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/terms-conditions" component={TermsConditions} />
      <Route path="/contact" component={Contact} />
      <Route path="/about" component={About} />
      <Route path="/blog" component={Blog} />
      <Route path="/cookies" component={Cookies} />

      {/* Customer Routes */}
      <Route path="/login" component={Login} />
      <Route path="/login/callback" component={LoginCallback} />
      <Route path="/profile" component={CustomerProfile} />
      <Route path="/cart" component={Cart} />

      {/* Admin Routes */}
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/dashboard">
        {(params) => <ProtectedRoute component={AdminDashboard} params={params} />}
      </Route>
      <Route path="/admin/projects">
        {(params) => <ProtectedRoute component={AdminProjects} params={params} />}
      </Route>
      <Route path="/admin/projects/new">
        {(params) => <ProtectedRoute component={AdminProjectNew} params={params} />}
      </Route>
      <Route path="/admin/projects/:id/edit">
        {(params) => <ProtectedRoute component={AdminProjectEdit} params={params} />}
      </Route>
      <Route path="/admin/orders">
        {(params) => <ProtectedRoute component={AdminOrders} params={params} />}
      </Route>
      <Route path="/admin/categories">
        {(params) => <ProtectedRoute component={AdminCategories} params={params} />}
      </Route>
      <Route path="/admin/reviews">
        {(params) => <ProtectedRoute component={AdminReviews} params={params} />}
      </Route>
      <Route path="/admin/settings">
        {(params) => <ProtectedRoute component={AdminSiteSettings} params={params} />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent({ searchQuery, setSearchQuery, isAuthenticated, setIsAuthenticated }) {
  // Apply site settings (title, favicon, etc.) - must be inside QueryClientProvider
  useSiteSettings();

  return (
    <>
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isAuthenticated={isAuthenticated}
        setIsAuthenticated={setIsAuthenticated}
      />
      <Router
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isAuthenticated={isAuthenticated}
      />
      <Footer />
      <Toaster />
    </>
  );
}

function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is authenticated on app load
    const token = localStorage.getItem("adminToken");
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="theme"
    >
      <QueryClientProvider client={queryClient}>
        <CartProvider>
          <TooltipProvider>
            <AppContent
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              isAuthenticated={isAuthenticated}
              setIsAuthenticated={setIsAuthenticated}
            />
          </TooltipProvider>
        </CartProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
