import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Download, CheckCircle, AlertCircle, Clock, LayoutDashboard, FileText, FileSpreadsheet, File, Search, X, Filter } from "lucide-react";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AdminOrders() {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  const { toast } = useToast();

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/admin/orders"],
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

  const getOrderTitle = (order) => {
    if (order.projectId) {
      const project = projects.find(p => p.id === order.projectId);
      return project?.title || "Unknown Project";
    }
    if (order.items && Array.isArray(order.items) && order.items.length > 0) {
      return `${order.items.length} Items Order`;
    }
    return "General Order";
  };

  // Filter and sort orders
  const filteredAndSortedOrders = useMemo(() => {
    let filtered = orders.filter((order) => {
      // Search query filter (name, email, phone, order ID, project name)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const projectTitle = getOrderTitle(order).toLowerCase();
        const userName = (order.userName || "").toLowerCase();
        const email = (order.email || "").toLowerCase();
        const phone = (order.phone || "").toLowerCase();
        const orderId = (order.id || "").toLowerCase();
        const paymentId = (order.razorpayPaymentId || "").toLowerCase();

        const matchesSearch =
          projectTitle.includes(query) ||
          userName.includes(query) ||
          email.includes(query) ||
          phone.includes(query) ||
          orderId.includes(query) ||
          paymentId.includes(query);

        if (!matchesSearch) return false;
      }

      // Status filter
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }

      // Date range filter
      if (dateFrom || dateTo) {
        const orderDate = new Date(order.createdAt || order.created_at);
        orderDate.setHours(0, 0, 0, 0);

        if (dateFrom) {
          const fromDate = new Date(dateFrom);
          fromDate.setHours(0, 0, 0, 0);
          if (orderDate < fromDate) return false;
        }

        if (dateTo) {
          const toDate = new Date(dateTo);
          toDate.setHours(23, 59, 59, 999);
          if (orderDate > toDate) return false;
        }
      }

      return true;
    });

    // Sort orders
    filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt || a.created_at);
      const dateB = new Date(b.createdAt || b.created_at);
      const amountA = parseFloat(a.amount || 0);
      const amountB = parseFloat(b.amount || 0);
      const nameA = (a.userName || "").toLowerCase();
      const nameB = (b.userName || "").toLowerCase();

      switch (sortBy) {
        case "newest":
          return dateB - dateA;
        case "oldest":
          return dateA - dateB;
        case "amount-high":
          return amountB - amountA;
        case "amount-low":
          return amountA - amountB;
        case "name-asc":
          return nameA.localeCompare(nameB);
        case "name-desc":
          return nameB.localeCompare(nameA);
        default:
          return dateB - dateA;
      }
    });

    return filtered;
  }, [orders, searchQuery, statusFilter, dateFrom, dateTo, sortBy, projects]);

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDateFrom("");
    setDateTo("");
    setSortBy("newest");
  };

  const hasActiveFilters = searchQuery.trim() !== "" || statusFilter !== "all" || dateFrom !== "" || dateTo !== "";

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
    switch (status) {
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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2" data-testid="text-page-title">
              Orders
            </h1>
            <p className="text-muted-foreground" data-testid="text-page-subtitle">
              {filteredAndSortedOrders.length} of {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </p>
          </div>
          <Link href="/admin/dashboard">
            <Button variant="outline" data-testid="button-dashboard">
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </Link>
        </div>

        {/* Search and Filter Section */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Search & Filter Orders
              </CardTitle>
              <div className="flex gap-2">
                {hasActiveFilters && (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    <X className="h-4 w-4 mr-2" />
                    Clear Filters
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  {showFilters ? "Hide" : "Show"} Filters
                </Button>
              </div>
            </div>
          </CardHeader>
          {showFilters && (
            <CardContent className="space-y-4">
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, phone, order ID, payment ID, or project name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status Filter */}
                <div className="space-y-2">
                  <Label htmlFor="status-filter">Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger id="status-filter">
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Date From */}
                <div className="space-y-2">
                  <Label htmlFor="date-from">Date From</Label>
                  <Input
                    id="date-from"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                  />
                </div>

                {/* Date To */}
                <div className="space-y-2">
                  <Label htmlFor="date-to">Date To</Label>
                  <Input
                    id="date-to"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    min={dateFrom}
                  />
                </div>

                {/* Sort By */}
                <div className="space-y-2">
                  <Label htmlFor="sort-by">Sort By</Label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger id="sort-by">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Newest First</SelectItem>
                      <SelectItem value="oldest">Oldest First</SelectItem>
                      <SelectItem value="amount-high">Amount: High to Low</SelectItem>
                      <SelectItem value="amount-low">Amount: Low to High</SelectItem>
                      <SelectItem value="name-asc">Name: A to Z</SelectItem>
                      <SelectItem value="name-desc">Name: Z to A</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          )}
        </Card>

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
            ) : filteredAndSortedOrders.length > 0 ? (
              <div className="space-y-4">
                {filteredAndSortedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border rounded-lg hover-elevate"
                    data-testid={`order-item-${order.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold mb-1" data-testid={`text-order-project-${order.id}`}>
                        {getOrderTitle(order)}
                      </h3>
                      <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                        <p data-testid={`text-order-customer-${order.id}`}>
                          <span className="font-medium">{order.userName}</span> • {order.email}
                        </p>
                        <p data-testid={`text-order-phone-${order.id}`}>
                          📞 {order.phone}
                          {order.alternatePhone && ` • ${order.alternatePhone}`}
                        </p>
                        {order.addressLine1 && (
                          <div className="text-xs bg-blue-50 dark:bg-blue-950 p-2 rounded border border-blue-200 dark:border-blue-800">
                            <p className="font-semibold text-blue-900 dark:text-blue-100 mb-1">📍 Delivery Address:</p>
                            <p className="text-blue-800 dark:text-blue-200">
                              {order.addressLine1}
                              {order.addressLine2 && `, ${order.addressLine2}`}
                              {order.landmark && ` (Near: ${order.landmark})`}
                              <br />
                              {order.city}, {order.state} - {order.pincode}
                              {order.country && order.country !== 'India' && `, ${order.country}`}
                            </p>
                          </div>
                        )}
                        <p className="text-xs font-semibold text-foreground" data-testid={`text-order-date-${order.id}`}>
                          📅 {format(new Date(order.createdAt || order.created_at), "PPp")}
                        </p>
                        {order.razorpayPaymentId && (
                          <p className="text-xs font-mono bg-muted p-1 rounded">
                            💳 Payment: {order.razorpayPaymentId}
                          </p>
                        )}
                        {order.razorpayOrderId && (
                          <p className="text-xs font-mono bg-muted p-1 rounded">
                            🆔 Order ID: {order.razorpayOrderId}
                          </p>
                        )}
                        {order.selectedAddons && Array.isArray(order.selectedAddons) && order.selectedAddons.length > 0 && (
                          <p className="text-xs text-primary">
                            ➕ {order.selectedAddons.length} addon(s) selected
                          </p>
                        )}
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
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="flex items-center gap-1"
                                  data-testid={`button-download-${order.id}`}
                                >
                                  <Download className="h-4 w-4" />
                                  Download
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={async () => {
                                    try {
                                      const adminToken = localStorage.getItem("adminToken");
                                      const response = await fetch(`/api/admin/orders/${order.id}/export/pdf`, {
                                        headers: {
                                          'Authorization': `Bearer ${adminToken}`,
                                        },
                                      });
                                      if (!response.ok) throw new Error('Failed to download');
                                      const blob = await response.blob();
                                      const url = window.URL.createObjectURL(blob);
                                      const link = document.createElement('a');
                                      link.href = url;
                                      link.download = `Order_${order.id}.pdf`;
                                      document.body.appendChild(link);
                                      link.click();
                                      document.body.removeChild(link);
                                      window.URL.revokeObjectURL(url);
                                      toast({
                                        title: "Download Started",
                                        description: "PDF download has started",
                                      });
                                    } catch (error) {
                                      toast({
                                        title: "Download Failed",
                                        description: error.message || "Failed to download PDF",
                                        variant: "destructive",
                                      });
                                    }
                                  }}
                                >
                                  <FileText className="h-4 w-4 mr-2" />
                                  Download as PDF
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={async () => {
                                    try {
                                      const adminToken = localStorage.getItem("adminToken");
                                      const response = await fetch(`/api/admin/orders/${order.id}/export/word`, {
                                        headers: {
                                          'Authorization': `Bearer ${adminToken}`,
                                        },
                                      });
                                      if (!response.ok) throw new Error('Failed to download');
                                      const blob = await response.blob();
                                      const url = window.URL.createObjectURL(blob);
                                      const link = document.createElement('a');
                                      link.href = url;
                                      link.download = `Order_${order.id}.docx`;
                                      document.body.appendChild(link);
                                      link.click();
                                      document.body.removeChild(link);
                                      window.URL.revokeObjectURL(url);
                                      toast({
                                        title: "Download Started",
                                        description: "Word document download has started",
                                      });
                                    } catch (error) {
                                      toast({
                                        title: "Download Failed",
                                        description: error.message || "Failed to download Word document",
                                        variant: "destructive",
                                      });
                                    }
                                  }}
                                >
                                  <File className="h-4 w-4 mr-2" />
                                  Download as Word
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={async () => {
                                    try {
                                      const adminToken = localStorage.getItem("adminToken");
                                      const response = await fetch(`/api/admin/orders/${order.id}/export/excel`, {
                                        headers: {
                                          'Authorization': `Bearer ${adminToken}`,
                                        },
                                      });
                                      if (!response.ok) throw new Error('Failed to download');
                                      const blob = await response.blob();
                                      const url = window.URL.createObjectURL(blob);
                                      const link = document.createElement('a');
                                      link.href = url;
                                      link.download = `Order_${order.id}.xlsx`;
                                      document.body.appendChild(link);
                                      link.click();
                                      document.body.removeChild(link);
                                      window.URL.revokeObjectURL(url);
                                      toast({
                                        title: "Download Started",
                                        description: "Excel file download has started",
                                      });
                                    } catch (error) {
                                      toast({
                                        title: "Download Failed",
                                        description: error.message || "Failed to download Excel file",
                                        variant: "destructive",
                                      });
                                    }
                                  }}
                                >
                                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                                  Download as Excel
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : hasActiveFilters ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4" data-testid="text-no-orders">
                  No orders match your filters
                </p>
                <Button variant="outline" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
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
