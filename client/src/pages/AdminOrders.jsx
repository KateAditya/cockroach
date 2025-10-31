import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function AdminOrders() {
  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/orders"],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  });

  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const getProjectTitle = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.title || "Unknown Project";
  };

  const getStatusBadge = (status) => {
    const variants = {
      completed: "default",
      pending: "secondary",
      failed: "destructive",
    };
    return variants[status] || "secondary";
  };

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-page-title">
            Orders
          </h1>
          <p className="text-muted-foreground" data-testid="text-page-subtitle">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} total
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle data-testid="text-card-title">All Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {ordersLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : sortedOrders.length > 0 ? (
              <div className="space-y-4">
                {sortedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border rounded-lg hover-elevate"
                    data-testid={`order-item-${order.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold mb-1" data-testid={`text-order-project-${order.id}`}>
                        {getProjectTitle(order.projectId)}
                      </h3>
                      <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                        <p data-testid={`text-order-customer-${order.id}`}>
                          <span className="font-medium">{order.userName}</span> • {order.email}
                        </p>
                        <p data-testid={`text-order-phone-${order.id}`}>
                          {order.phone}
                        </p>
                        <p className="text-xs" data-testid={`text-order-date-${order.id}`}>
                          {format(new Date(order.createdAt), "PPp")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary" data-testid={`text-order-amount-${order.id}`}>
                          ${parseFloat(order.amount).toFixed(2)}
                        </p>
                        <Badge
                          variant={getStatusBadge(order.status)}
                          data-testid={`badge-order-status-${order.id}`}
                        >
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground" data-testid="text-no-orders">
                  No orders yet
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
