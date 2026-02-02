import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { CheckCircle2, Download, Mail, Home } from "lucide-react";
import ReviewDialog from "@/components/ReviewDialog";

export default function ThankYou() {
  const [, params] = useRoute("/thank-you/:id");
  const orderId = params?.id;
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [hasShownReviewDialog, setHasShownReviewDialog] = useState(false);

  const { data: order, isLoading, error: orderError } = useQuery({
    queryKey: [`/api/orders/${orderId}`],
    enabled: !!orderId,
    retry: 2,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    onError: (error) => {
      console.error("Error fetching order:", error);
    },
    onSuccess: (data) => {
      console.log("Order fetched successfully:", data);
    },
  });

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: [`/api/projects/${order?.projectId}`],
    enabled: !!order?.projectId && !!order,
  });



  // Show review dialog after download (once)
  useEffect(() => {
    if (order?.status === 'completed' && project && !hasShownReviewDialog) {
      // Check if user has already reviewed this order
      const checkExistingReview = async () => {
        try {
          const response = await fetch(`/api/reviews/order/${orderId}`);
          if (response.ok) {
            const existingReview = await response.json();
            if (!existingReview) {
              // Show review dialog after 3 seconds
              const timer = setTimeout(() => {
                setShowReviewDialog(true);
                setHasShownReviewDialog(true);
              }, 3000);
              return () => clearTimeout(timer);
            }
          }
        } catch (error) {
          console.error('Error checking existing review:', error);
        }
      };
      checkExistingReview();
    }
  }, [order?.status, project, orderId, hasShownReviewDialog]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center py-12 px-4">
        <div className="max-w-2xl w-full space-y-6">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  // Show error if no order ID provided
  if (!orderId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" data-testid="text-no-order-id">
            Invalid Order
          </h1>
          <Link href="/">
            <Button data-testid="button-home">Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Show error if order not found after loading
  if (orderError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" data-testid="text-not-found">
            Order Not Found
          </h1>
          <p className="text-muted-foreground mb-4">
            {orderError?.message || "The order you're looking for doesn't exist."}
          </p>
          <Link href="/">
            <Button data-testid="button-home">Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Show content even if order is still loading or pending
  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" data-testid="text-loading-order">
            Loading Order Details...
          </h1>
          <p className="text-muted-foreground mb-4">
            Please wait while we fetch your order information.
          </p>
        </div>
      </div>
    );
  }

  const isCompleted = order?.status === 'completed';
  const isPending = order?.status === 'pending' || order?.status === 'created';

  return (
    <div className="min-h-screen bg-background py-16 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Icon */}
        <div className="text-center mb-8">
          {isCompleted ? (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
                <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-success-title">
                Payment Successful!
              </h1>
              <p className="text-lg text-muted-foreground" data-testid="text-success-subtitle">
                Thank you for your purchase
              </p>
            </>
          ) : (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-yellow-100 dark:bg-yellow-900/30 mb-4">
                <CheckCircle2 className="h-12 w-12 text-yellow-600 dark:text-yellow-400" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-pending-title">
                Order Received!
              </h1>
              <p className="text-lg text-muted-foreground" data-testid="text-pending-subtitle">
                Your payment is being processed
              </p>
            </>
          )}
        </div>

        {/* Order Details Card */}
        <Card className="mb-6">
          <CardContent className="pt-6 space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4" data-testid="text-order-details">
                Order Details
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-mono" data-testid="text-order-id">
                    {order?.id ? order.id.slice(0, 8) : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Project</span>
                  <span className="font-medium" data-testid="text-project-name">
                    {projectLoading ? "Loading..." : (project?.title || "N/A")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount Paid</span>
                  <span className="font-medium" data-testid="text-amount-paid">
                    {formatCurrency(parseFloat(order?.amount || 0))}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant={order?.status === 'completed' ? 'default' : 'secondary'} data-testid="badge-status">
                    {order?.status === 'completed' ? 'Completed' : (order?.status || 'Pending')}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium" data-testid="text-email">{order?.email || "N/A"}</span>
                </div>
              </div>
            </div>

            {/* Shipping Information */}
            <div className="bg-primary/5 rounded-lg p-6 space-y-4 text-center border-2 border-primary/20">
              <div className="flex items-center gap-2 text-sm font-medium text-primary justify-center mb-2">
                <CheckCircle2 className="h-5 w-5" />
                <span>Order Placed Successfully</span>
              </div>
              <p className="text-sm text-foreground">
                Your order will be shipped to:
              </p>
              <div className="bg-background rounded p-3 text-left w-full max-w-sm mx-auto text-sm border">
                <p className="font-semibold">{order?.userName}</p>
                <p>{order?.addressLine1}</p>
                {order?.addressLine2 && <p>{order.addressLine2}</p>}
                <p>{order?.city}, {order?.state} - {order?.pincode}</p>
                <p>{order?.country}</p>
                <p className="mt-2 text-muted-foreground"><span className="font-medium">Phone:</span> {order?.phone}</p>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                You will receive a tracking number once your package is shipped.
              </p>
            </div>

            {/* Email Notification */}
            <div className="bg-muted/50 rounded-lg p-4 flex items-start gap-3">
              <Mail className="h-5 w-5 text-primary mt-0.5" />
              <div className="text-sm">
                <p className="font-medium mb-1">Email Confirmation Sent</p>
                <p className="text-muted-foreground">
                  We've sent a confirmation email to <span className="font-medium">{order?.email || "your email"}</span> with your download link and order details.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/" className="flex-1">
            <Button variant="outline" className="w-full" data-testid="button-home-action">
              <Home className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <Link href="/projects" className="flex-1">
            <Button variant="outline" className="w-full" data-testid="button-browse-more">
              Browse More Projects
            </Button>
          </Link>
        </div>

        {/* Support */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>Need help? Contact us at <a href="mailto:support@projectmart.com" className="text-primary hover:underline">support@projectmart.com</a></p>
        </div>
      </div>

      {/* Review Dialog */}
      {order && project && (
        <ReviewDialog
          open={showReviewDialog}
          onOpenChange={setShowReviewDialog}
          projectId={project.id}
          orderId={order.id}
          userName={order.userName}
          email={order.email}
          onSuccess={() => {
            setShowReviewDialog(false);
          }}
        />
      )}
    </div>
  );
}
