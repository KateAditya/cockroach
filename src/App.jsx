import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/Navbar";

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
import NotFound from "@/pages/not-found.jsx";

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
      <Route path="/checkout/:id" component={Checkout} />
      <Route path="/thank-you/:id" component={ThankYou} />
      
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
      
      <Route component={NotFound} />
    </Switch>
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
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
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
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;