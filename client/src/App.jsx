import { useState } from "react";
import { Switch, Route } from "wouter";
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
import NotFound from "@/pages/not-found";

function Router({ searchQuery, onSearchChange }) {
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
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/projects" component={AdminProjects} />
      <Route path="/admin/projects/new" component={AdminProjectNew} />
      <Route path="/admin/projects/:id/edit" component={AdminProjectEdit} />
      <Route path="/admin/orders" component={AdminOrders} />
      <Route path="/admin/categories" component={AdminCategories} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
        <Router searchQuery={searchQuery} onSearchChange={setSearchQuery} />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
