import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Download, Mail, Home } from "lucide-react";

export default function ThankYou() {
  const [, params] = useRoute("/thank-you/:id");
  const orderId = params?.id;

  const { data: order, isLoading } = useQuery({
    queryKey: [`/api/orders/${orderId}`],
    enabled: !!orderId,
  });

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${order?.projectId}`],
    enabled: !!order?.projectId,
  });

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

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" data-testid="text-not-found">
            Order Not Found
          </h1>
          <Link href="/">
            <Button data-testid="button-home">Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const downloadUrl = order.downloadToken
    ? `/api/download/${order.downloadToken}`
    : null;

  return (
    <div className="min-h-screen bg-background py-16 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Icon */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
            <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-success-title">
            Payment Successful!
          </h1>
          <p className="text-lg text-muted-foreground" data-testid="text-success-subtitle">
            Thank you for your purchase
          </p>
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
                  <span className="font-mono" data-testid="text-order-id">{order.id.slice(0, 8)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Project</span>
                  <span className="font-medium" data-testid="text-project-name">
                    {project?.title || "Loading..."}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount Paid</span>
                  <span className="font-medium" data-testid="text-amount-paid">
                    ${parseFloat(order.amount).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium" data-testid="text-email">{order.email}</span>
                </div>
              </div>
            </div>

            {/* Download Button */}
            {downloadUrl && (
              <div className="bg-primary/5 rounded-lg p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span>A download link has been sent to your email</span>
                </div>
                <a href={downloadUrl} download>
                  <Button size="lg" className="w-full" data-testid="button-download">
                    <Download className="h-5 w-5 mr-2" />
                    Download Now
                  </Button>
                </a>
                <p className="text-xs text-center text-muted-foreground">
                  Download link expires in 1 hour
                </p>
              </div>
            )}

            {/* Email Notification */}
            <div className="bg-muted/50 rounded-lg p-4 flex items-start gap-3">
              <Mail className="h-5 w-5 text-primary mt-0.5" />
              <div className="text-sm">
                <p className="font-medium mb-1">Email Confirmation Sent</p>
                <p className="text-muted-foreground">
                  We've sent a confirmation email to <span className="font-medium">{order.email}</span> with your download link and order details.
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
    </div>
  );
}
