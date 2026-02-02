import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, ShoppingBag, DollarSign, Plus, List, FolderOpen, Star, Settings } from "lucide-react";

export default function AdminDashboard() {
  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/admin/orders"],
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const totalProjects = projects.length;
  const totalOrders = orders.length;
  const totalRevenue = orders
    .filter(o => o.status === "completed")
    .reduce((sum, o) => sum + parseFloat(o.amount || 0), 0);

  const recentOrders = orders
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-dashboard-title">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground" data-testid="text-dashboard-subtitle">
            Manage your projects and orders
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Link href="/admin/projects/new">
            <Button className="w-full h-auto py-6" data-testid="button-add-project">
              <Plus className="h-5 w-5 mr-2" />
              Add New Project
            </Button>
          </Link>
          <Link href="/admin/projects">
            <Button variant="outline" className="w-full h-auto py-6" data-testid="button-manage-projects">
              <List className="h-5 w-5 mr-2" />
              Manage Projects
            </Button>
          </Link>
          <Link href="/admin/orders">
            <Button variant="outline" className="w-full h-auto py-6" data-testid="button-view-orders">
              <ShoppingBag className="h-5 w-5 mr-2" />
              View Orders
            </Button>
          </Link>
          <Link href="/admin/categories">
            <Button variant="outline" className="w-full h-auto py-6" data-testid="button-manage-categories">
              <FolderOpen className="h-5 w-5 mr-2" />
              Categories
            </Button>
          </Link>
          <Link href="/admin/reviews">
            <Button variant="outline" className="w-full h-auto py-6" data-testid="button-manage-reviews">
              <Star className="h-5 w-5 mr-2" />
              Reviews
            </Button>
          </Link>
          <Link href="/admin/settings">
            <Button variant="outline" className="w-full h-auto py-6" data-testid="button-site-settings">
              <Settings className="h-5 w-5 mr-2" />
              Site Settings
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" data-testid="text-stat-projects-label">
                Total Projects
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {projectsLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-stat-projects-value">
                  {totalProjects}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" data-testid="text-stat-orders-label">
                Total Orders
              </CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {ordersLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-stat-orders-value">
                  {totalOrders}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium" data-testid="text-stat-revenue-label">
                Total Revenue
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {ordersLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-stat-revenue-value">
                  ${totalRevenue.toFixed(2)}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle data-testid="text-recent-orders-title">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {ordersLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentOrders.length > 0 ? (
              <div className="space-y-4">
                {recentOrders.map((order) => {
                  const project = projects.find(p => p.id === order.projectId);
                  return (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                      data-testid={`order-item-${order.id}`}
                    >
                      <div className="flex-1">
                        <p className="font-medium" data-testid={`text-order-project-${order.id}`}>
                          {project?.title || "Unknown Project"}
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`text-order-customer-${order.id}`}>
                          {order.userName} • {order.email}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold" data-testid={`text-order-amount-${order.id}`}>
                          ${parseFloat(order.amount).toFixed(2)}
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`text-order-status-${order.id}`}>
                          {order.status}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8" data-testid="text-no-orders">
                No orders yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
