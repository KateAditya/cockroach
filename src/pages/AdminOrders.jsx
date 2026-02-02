import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Download, CheckCircle, AlertCircle, Clock } from "lucide-react";

export default function AdminOrders() {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const { toast } = useToast();

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/orders"],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ orderId, status }) => {
      return apiRequest(`/api/orders/${orderId}`, {
        method: "PATCH",
        body: { status },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Order updated",
        description: "The order status has been updated successfully.",
      });
      setIsUpdateDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update order status.",
        variant: "destructive",
      });
    },
  });

  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const getProjectTitle = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.title || "Unknown Project";
  };

  const getStatusBadge = (status) => {
    const variants = {
      completed: "success",
      pending: "secondary",
      failed: "destructive",
      processing: "warning",
    };
    return variants[status] || "secondary";
  };
  
  const getStatusIcon = (status) => {
    switch(status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-gray-500" />;
      case "failed":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case "processing":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };
  
  const handleUpdateStatus = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setIsUpdateDialogOpen(true);
  };
  
  const handleStatusChange = (value) => {
    setNewStatus(value);
  };
  
  const submitStatusUpdate = () => {
    if (selectedOrder && newStatus) {
      updateOrderMutation.mutate({
        orderId: selectedOrder.id,
        status: newStatus,
      });
    }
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
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={getStatusBadge(order.status)}
                            data-testid={`badge-order-status-${order.id}`}
                            className="flex items-center gap-1"
                          >
                            {getStatusIcon(order.status)}
                            {order.status}
                          </Badge>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleUpdateStatus(order)}
                            data-testid={`button-update-status-${order.id}`}
                          >
                            Update Status
                          </Button>
                          {order.status === "completed" && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="flex items-center gap-1"
                              data-testid={`button-download-${order.id}`}
                            >
                              <Download className="h-4 w-4" />
                              Download
                            </Button>
                          )}
                        </div>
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
      
      {/* Status Update Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Order Status</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="status">Status</Label>
            <Select value={newStatus} onValueChange={handleStatusChange}>
              <SelectTrigger id="status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUpdateDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={submitStatusUpdate}
              disabled={updateOrderMutation.isPending}
            >
              {updateOrderMutation.isPending ? "Updating..." : "Update Status"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
