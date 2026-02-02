import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/utils";
import { ArrowLeft, Shield, CreditCard } from "lucide-react";
import { Link } from "wouter";

export default function Checkout() {
  const [, params] = useRoute("/checkout/:id");
  const [, setLocation] = useLocation();
  const projectId = params?.id;
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    userName: "",
    email: "",
    phone: "",
    selectedAddons: []
  });

  const { data: project, isLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
    enabled: !!projectId,
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData) => {
      return await apiRequest("POST", "/api/orders/create-order", orderData);
    },
    onSuccess: (data) => {
      if (data.razorpayOrderId && data.razorpayKeyId) {
        initializeRazorpay(data);
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create order",
        variant: "destructive",
      });
    },
  });

  const verifyPaymentMutation = useMutation({
    mutationFn: async (paymentData) => {
      return await apiRequest("POST", "/api/orders/verify-payment", paymentData);
    },
    onSuccess: (data) => {
      if (data.success) {
        setLocation(`/thank-you/${data.orderId}`);
      }
    },
    onError: (error) => {
      toast({
        title: "Payment Verification Failed",
        description: error.message || "Please contact support",
        variant: "destructive",
      });
    },
  });

  const initializeRazorpay = (orderData) => {
    const options = {
      key: orderData.razorpayKeyId,
      amount: orderData.amount,
      currency: "INR",
      name: "ProjectMart",
      description: project.title,
      order_id: orderData.razorpayOrderId,
      handler: function (response) {
        verifyPaymentMutation.mutate({
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
          orderId: orderData.orderId,
        });
      },
      prefill: {
        name: formData.userName,
        email: formData.email,
        contact: formData.phone,
      },
      theme: {
        color: "#3b82f6",
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", function (response) {
      toast({
        title: "Payment Failed",
        description: response.error.description,
        variant: "destructive",
      });
    });
    rzp.open();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.userName || !formData.email || !formData.phone) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const originalPrice = parseFloat(project.price);
    const discountPercent = parseFloat(project.discount || 0);
    const basePrice = originalPrice - (originalPrice * discountPercent / 100);
    
    // Calculate addon prices
    const addonTotal = formData.selectedAddons.reduce((total, addonIndex) => {
      return total + (project.addons[addonIndex]?.price || 0);
    }, 0);
    
    const finalPrice = basePrice + addonTotal;

    createOrderMutation.mutate({
      userName: formData.userName,
      email: formData.email,
      phone: formData.phone,
      projectId: project.id,
      amount: finalPrice.toFixed(2),
      selectedAddons: formData.selectedAddons,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-4xl mx-auto px-4 md:px-8">
          <Skeleton className="h-10 w-32 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Skeleton className="h-96 w-full" />
            </div>
            <div>
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" data-testid="text-not-found">Project Not Found</h1>
          <Link href="/projects">
            <Button data-testid="button-back-to-projects">Back to Projects</Button>
          </Link>
        </div>
      </div>
    );
  }

  const originalPrice = parseFloat(project.price);
  const discountPercent = parseFloat(project.discount || 0);
  const basePrice = originalPrice - (originalPrice * discountPercent / 100);
  const addonTotal = formData.selectedAddons.reduce((total, addonIndex) => {
    return total + (project.addons[addonIndex]?.price || 0);
  }, 0);
  const finalPrice = basePrice + addonTotal;
  const hasDiscount = discountPercent > 0;

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 md:px-8">
        {/* Back Button */}
        <div className="mb-8">
          <Link href={`/project/${project.id}`}>
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Project
            </Button>
          </Link>
        </div>

        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-page-title">
            Checkout
          </h1>
          <p className="text-muted-foreground" data-testid="text-page-subtitle">
            Complete your purchase to get instant access
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-form-title">Your Information</CardTitle>
                <CardDescription data-testid="text-form-description">
                  We'll send your download link to this email address
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="userName" data-testid="label-name">
                      Full Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="userName"
                      type="text"
                      placeholder="John Doe"
                      value={formData.userName}
                      onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                      required
                      data-testid="input-name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" data-testid="label-email">
                      Email Address <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      data-testid="input-email"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" data-testid="label-phone">
                      Phone Number <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1234567890"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                      data-testid="input-phone"
                    />
                  </div>

                  {project.addons?.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <h4 className="font-semibold mb-2">Available Add-ons</h4>
                        <div className="space-y-2">
                          {project.addons.map((addon, index) => (
                            <div key={index} className="flex items-center">
                              <input
                                type="checkbox"
                                id={`addon-${index}`}
                                checked={formData.selectedAddons.includes(index)}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setFormData(prev => ({
                                    ...prev,
                                    selectedAddons: checked 
                                      ? [...prev.selectedAddons, index]
                                      : prev.selectedAddons.filter(i => i !== index)
                                  }));
                                }}
                                className="mr-2"
                              />
                              <label htmlFor={`addon-${index}`} className="flex flex-1 justify-between">
                                <span>{addon.name}</span>
                                <span className="font-medium">{formatCurrency(addon.price)}</span>
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  <Separator />

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Shield className="h-4 w-4" />
                    <span>Secure payment powered by Razorpay</span>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={createOrderMutation.isPending || verifyPaymentMutation.isPending}
                    data-testid="button-pay-now"
                  >
                    <CreditCard className="h-5 w-5 mr-2" />
                    {createOrderMutation.isPending || verifyPaymentMutation.isPending
                      ? "Processing..."
                      : `Pay ${formatCurrency(finalPrice)}`}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle data-testid="text-summary-title">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-video rounded-md overflow-hidden border bg-muted">
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover"
                    data-testid="img-project-summary"
                  />
                </div>

                <div>
                  <h3 className="font-semibold mb-2" data-testid="text-project-title-summary">
                    {project.title}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.slice(0, 3).map((tech, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Base Price</span>
                    <span data-testid="text-summary-base-price">
                      {formatCurrency(originalPrice)}
                    </span>
                  </div>
                  {hasDiscount && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Discount ({discountPercent}%)</span>
                      <span className="text-green-600 dark:text-green-400" data-testid="text-summary-discount">
                        -{formatCurrency(originalPrice - basePrice)}
                      </span>
                    </div>
                  )}
                  
                  {formData.selectedAddons.length > 0 && (
                    <>
                      <div className="pt-2">
                        <span className="text-sm text-muted-foreground">Selected Add-ons:</span>
                        {formData.selectedAddons.map((addonIndex) => {
                          const addon = project.addons[addonIndex];
                          return (
                            <div key={addonIndex} className="flex justify-between text-sm mt-1">
                              <span>{addon.name}</span>
                              <span>{formatCurrency(addon.price)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                  
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary" data-testid="text-summary-total">
                      {formatCurrency(finalPrice)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
