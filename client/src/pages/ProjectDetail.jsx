import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  ArrowLeft, Check, Download, Tag, Star, Zap, Shield, Clock,
  Code, FileText, Sparkles, TrendingUp, Play, MessageSquare,
  X, Truck, MapPin, ShoppingBag as ShoppingBagIcon,
  ChevronLeft, ChevronRight
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import ProjectCard from "@/components/ProjectCard";
import ReviewDialog from "@/components/ReviewDialog";
import { motion } from "framer-motion";
import { queryClient } from "@/lib/queryClient";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";

// Helper function to render stars
const renderStars = (rating) => {
  // Ensure rating is a number
  const numRating = typeof rating === 'number' ? rating : parseFloat(rating) || 0;

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= numRating;
        return (
          <Star
            key={star}
            className={`h-4 w-4 ${isFilled
              ? "fill-yellow-400 text-yellow-400"
              : "fill-gray-300 text-gray-300"
              }`}
          />
        );
      })}
    </div>
  );
};
export default function ProjectDetail() {
  const [, params] = useRoute("/project/:id");
  const projectId = params?.id;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { addToCart, isAddingToCart } = useCart();
  const [selectedQuantityIndex, setSelectedQuantityIndex] = useState(0);
  const [showDemoDialog, setShowDemoDialog] = useState(false);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [showCustomVideo, setShowCustomVideo] = useState(false);
  const [playingVideo, setPlayingVideo] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Derive images from project data
  // If project is loaded, use its images array, or fallback to imageUrl
  // We'll calculate this inside the render or just memoize it if we had project available here.
  // Since 'project' comes from useQuery below, we can't define it *before* useQuery.
  // However, we can define the state here.

  // We need to move the derived logic AFTER 'project' is defined.
  // But we can add the state here.

  const handleAddToCart = () => {
    if (!project) return;

    const quantityOption = project.quantities?.[selectedQuantityIndex] || {
      value: 1,
      unit: "unit",
      price: project.price,
      sufficientFor: "Single Use"
    };

    addToCart({
      projectId: project.id,
      project: project,
      quantityOption,
      selectedAddons: [], // Cart page will handle adding addons
      quantity: quantity
    });
  };

  const { data: project, isLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
    enabled: !!projectId,
  });

  const projectImages = project
    ? (project.images && project.images.length > 0
      ? project.images
      : (project.imageUrl ? [project.imageUrl] : []))
    : [];

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % projectImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + projectImages.length) % projectImages.length);
  };

  const { data: allProjects = [] } = useQuery({
    queryKey: ["/api/projects"],
  });

  // Fetch reviews for this project
  const { data: reviews = [] } = useQuery({
    queryKey: [`/api/reviews/project/${projectId}`],
    enabled: !!projectId,
  });

  // Get first category from project's categories array
  const firstCategory = project?.categories && project.categories.length > 0
    ? project.categories[0]
    : null;

  // Calculate average rating
  const approvedReviews = reviews.filter(r => r.status === 'approved');
  const averageRating = approvedReviews.length > 0
    ? approvedReviews.reduce((sum, r) => sum + parseFloat(r.rating || 0), 0) / approvedReviews.length
    : 0;
  const totalReviews = approvedReviews.length;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <Skeleton className="h-10 w-32 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="aspect-video w-full" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div>
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-white" data-testid="text-not-found">Product Not Found</h1>
          <Link href="/projects">
            <Button data-testid="button-back-to-projects">Back to Products</Button>
          </Link>
        </div>
      </div>
    );
  }

  const selectedVariantPrice = project.quantities?.[selectedQuantityIndex]?.price
    ? parseFloat(project.quantities[selectedQuantityIndex].price)
    : parseFloat(project.price);

  const originalPrice = selectedVariantPrice;
  const discountPercent = parseFloat(project.discount || 0);
  const discountedPrice = originalPrice - (originalPrice * discountPercent / 100);
  const hasDiscount = discountPercent > 0;

  // Get demo URL and convert to embed format if YouTube
  const demoUrl = project.demoUrl || project.demo_url;
  const getYouTubeEmbedUrl = (url) => {
    if (!url || typeof url !== 'string') return null;

    // Clean the URL
    const cleanUrl = url.trim();

    // Handle various YouTube URL formats
    let videoId = null;

    // Format: https://www.youtube.com/watch?v=VIDEO_ID
    if (cleanUrl.includes('youtube.com/watch')) {
      const match = cleanUrl.match(/[?&]v=([^&\n?#]+)/);
      if (match && match[1]) {
        videoId = match[1];
      }
    }
    // Format: https://youtu.be/VIDEO_ID
    else if (cleanUrl.includes('youtu.be/')) {
      const match = cleanUrl.match(/youtu\.be\/([^?\n&#]+)/);
      if (match && match[1]) {
        videoId = match[1];
      }
    }
    // Format: https://www.youtube.com/embed/VIDEO_ID
    else if (cleanUrl.includes('youtube.com/embed/')) {
      const match = cleanUrl.match(/embed\/([^?\n&#]+)/);
      if (match && match[1]) {
        videoId = match[1];
      }
    }
    // Format: https://www.youtube.com/v/VIDEO_ID
    else if (cleanUrl.includes('youtube.com/v/')) {
      const match = cleanUrl.match(/\/v\/([^?\n&#]+)/);
      if (match && match[1]) {
        videoId = match[1];
      }
    }

    // If we found a video ID, return the embed URL
    if (videoId) {
      // Remove any additional parameters from video ID
      videoId = videoId.split('&')[0].split('?')[0];
      // Add YouTube embed parameters for better controls and quality settings
      return `https://www.youtube.com/embed/${videoId}?enablejsapi=1&origin=${window.location.origin}&modestbranding=1&rel=0&controls=1&showinfo=0&fs=1&iv_load_policy=3&cc_load_policy=0&playsinline=1`;
    }

    return null;
  };

  const embedUrl = demoUrl ? getYouTubeEmbedUrl(demoUrl) : null;

  const relatedProjects = allProjects
    .filter(p => {
      if (!p.categories || !project.categories) return false;
      // Check if projects share any category
      const projectCategoryIds = project.categories.map(c => c.id || c);
      const pCategoryIds = p.categories.map(c => c.id || c);
      return p.id !== project.id && projectCategoryIds.some(id => pCategoryIds.includes(id));
    })
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link href="/projects">
            <Button variant="ghost" size="sm" data-testid="button-back" className="hover:bg-accent/50">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Products
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Left Column: Product Details */}
          <div className="space-y-8">
            <div>
              <p className="text-sm text-muted-foreground mb-2 tracking-wide uppercase">
                {firstCategory?.name || "ProjectMart Official"}
              </p>
              <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight" data-testid="text-project-title">
                {project.title}
              </h1>


              {/* Quantity Selector */}
              <div className="mb-6">
                <span className="text-base font-medium block mb-3 text-muted-foreground uppercase tracking-wide text-xs">Quantity</span>
                <div className="flex items-center">
                  <div className="flex items-center w-32 border-2 rounded-lg bg-background">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 flex items-center justify-center hover:bg-muted transition-colors rounded-l-md"
                      disabled={quantity <= 1}
                    >
                      -
                    </button>
                    <div className="flex-1 text-center font-bold text-lg">{quantity}</div>
                    <button
                      onClick={() => setQuantity(Math.min(99, quantity + 1))}
                      className="w-10 h-10 flex items-center justify-center hover:bg-muted transition-colors rounded-r-md"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Size / Options Selector */}
              {project.quantities && project.quantities.length > 0 && (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-base font-medium text-muted-foreground uppercase tracking-wide text-xs">Select Option</span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {project.quantities.map((qty, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedQuantityIndex(index)}
                        className={`
                          px-5 py-3 rounded-xl text-sm font-bold transition-all border-2 flex flex-col items-center min-w-[80px]
                          ${selectedQuantityIndex === index
                            ? "bg-primary text-primary-foreground border-primary shadow-lg scale-105"
                            : "bg-background text-foreground border-muted hover:border-primary/50 hover:bg-accent"}
                        `}
                      >
                        <span className="text-base">{qty.value} {qty.unit}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sufficient For Info */}
              {project.quantities?.[selectedQuantityIndex]?.sufficientFor && (
                <div className="mb-8 bg-accent/30 p-3 rounded-lg border border-accent inline-block">
                  <p className="text-sm text-foreground flex items-center gap-2 font-medium">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-muted-foreground">Suitable for:</span>
                    {project.quantities[selectedQuantityIndex].sufficientFor}
                  </p>
                </div>
              )}

              {/* Price Display */}
              <div className="mb-8 border-t pt-6 border-border">
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Total Price</p>
                <div className="flex items-baseline gap-4">
                  <span className="text-4xl md:text-5xl font-black text-foreground tracking-tight" data-testid="text-final-price">
                    {formatCurrency(discountedPrice)}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="text-xl text-muted-foreground line-through font-medium" data-testid="text-original-price">
                        {formatCurrency(originalPrice)}
                      </span>
                      <Badge variant="destructive" className="text-sm px-2 py-0.5 uppercase tracking-wide">
                        {discountPercent}% OFF
                      </Badge>
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                <Button
                  onClick={handleAddToCart}
                  variant="outline"
                  size="lg"
                  className="flex-1 h-12 text-base border-primary text-primary hover:bg-primary/10 rounded-full"
                  disabled={isAddingToCart}
                >
                  {isAddingToCart ? "Adding..." : "Add to cart"}
                </Button>

                <Link href={`/checkout/${project.id}?qty=${quantity}&opt=${selectedQuantityIndex}`} className="flex-1">
                  <Button
                    variant="default"
                    size="lg"
                    className="w-full h-12 text-base bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all"
                  >
                    Buy Now <Zap className="ml-2 h-4 w-4 fill-current" />
                  </Button>
                </Link>
              </div>

              {/* Delivery Timeline */}
              <div className="py-6 border-t border-b border-border/50">
                <div className="relative flex justify-between items-center max-w-md mx-auto sm:mx-0">
                  {/* Progress Line */}
                  <div className="absolute top-1/2 left-0 w-full h-0.5 bg-muted -z-10 -translate-y-1/2" />

                  {/* Steps */}
                  <div className="flex flex-col items-center gap-2 bg-background px-2">
                    <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center shadow-lg">
                      <ShoppingBagIcon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold">Ordered</span>
                  </div>

                  <div className="flex flex-col items-center gap-2 bg-background px-2">
                    <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center shadow-lg">
                      <Truck className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold">Order Ready</span>
                  </div>

                  <div className="flex flex-col items-center gap-2 bg-background px-2">
                    <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center shadow-lg">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold">Delivered</span>
                  </div>
                </div>
                <div className="flex justify-between max-w-md mx-auto sm:mx-0 mt-2 text-[10px] text-muted-foreground px-1">
                  <span>Today</span>
                  <span>2-3 Days</span>
                  <span>4-5 Days</span>
                </div>
              </div>
            </div>

            {/* Short Description */}
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-muted-foreground leading-relaxed">
                {project.description?.slice(0, 200)}...
                <button
                  onClick={() => document.getElementById('full-description')?.scrollIntoView({ behavior: 'smooth' })}
                  className="text-primary ml-1 hover:underline font-medium"
                >
                  Read more
                </button>
              </p>
            </div>
          </div>

          {/* Right Column: Image Gallery */}
          <div className="relative lg:sticky lg:top-24 h-fit">
            <div className="space-y-4">
              {/* Main Image Stage */}
              <div className="relative aspect-square w-full max-w-md mx-auto rounded-2xl overflow-hidden shadow-2xl bg-white border border-zinc-200 group">
                {/* Image */}
                {projectImages.length > 0 ? (
                  <div className="w-full h-full relative bg-white">
                    <motion.img
                      key={currentImageIndex}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      src={projectImages[currentImageIndex]}
                      alt={`${project.title} - View ${currentImageIndex + 1}`}
                      className="w-full h-full object-contain p-4"
                    />
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-muted text-muted-foreground p-8 text-center">
                    <Code className="h-16 w-16 mb-4 opacity-20" />
                    <p className="text-xl font-medium">No Image</p>
                  </div>
                )}

                {/* Navigation Arrows */}
                {projectImages.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/10 hover:bg-black/20 backdrop-blur-sm flex items-center justify-center text-black/70 transition-all opacity-0 group-hover:opacity-100"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/10 hover:bg-black/20 backdrop-blur-sm flex items-center justify-center text-black/70 transition-all opacity-0 group-hover:opacity-100"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </>
                )}

                {/* Floating Badges */}
                {hasDiscount && (
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-red-600/90 text-white hover:bg-red-600 text-sm px-3 py-1 shadow-lg backdrop-blur-sm border-0">
                      {discountPercent}% OFF
                    </Badge>
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {projectImages.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2 px-1 max-w-md mx-auto scrollbar-hide justify-center">
                  {projectImages.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`
                          relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all
                          ${currentImageIndex === index ? 'border-primary ring-2 ring-primary/20' : 'border-transparent opacity-70 hover:opacity-100'}
                        `}
                    >
                      <img src={img} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover bg-white" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Trust Badges Row */}
            <div className="grid grid-cols-3 gap-4 mt-6 max-w-md mx-auto">
              <div className="flex flex-col items-center text-center gap-2 p-3 rounded-xl bg-card border shadow-sm">
                <Shield className="h-5 w-5 text-primary" />
                <span className="text-xs font-medium">Secure</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2 p-3 rounded-xl bg-card border shadow-sm">
                <Zap className="h-5 w-5 text-primary" />
                <span className="text-xs font-medium">Instant</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2 p-3 rounded-xl bg-card border shadow-sm">
                <Star className="h-5 w-5 text-primary" />
                <span className="text-xs font-medium">Top Rated</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Sections Below */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12" id="full-description">
          {/* Detailed Description */}
          <div className="lg:col-span-2 space-y-12">
            <section>
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <FileText className="h-6 w-6 text-primary" />
                Product Details
              </h2>
              <Card className="border-0 shadow-none bg-transparent">
                <CardContent className="p-0 text-lg leading-relaxed text-muted-foreground whitespace-pre-wrap">
                  {project.description}
                </CardContent>
              </Card>
            </section>

            {/* Reviews Section */}
            <section>
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <Star className="h-6 w-6 text-primary" />
                Customer Reviews
              </h2>
              {/* ... Keep existing reviews logic but styled cleanly ... */}
              <Card className="border-none shadow-none bg-muted/30 rounded-2xl">
                <CardHeader>
                  {/* Rating Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="text-4xl font-bold">{averageRating.toFixed(1)}</div>
                      <div className="flex flex-col">
                        {renderStars(averageRating)}
                        <span className="text-sm text-muted-foreground mt-1">{totalReviews} Reviews</span>
                      </div>
                    </div>
                    <Button onClick={() => setShowReviewDialog(true)}>Write a Review</Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {approvedReviews.slice(0, 5).map(review => (
                    <div key={review.id} className="bg-background p-6 rounded-xl shadow-sm border">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-bold">{review.userName}</h4>
                          <span className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</span>
                        </div>
                        {renderStars(review.rating)}
                      </div>
                      <p className="text-muted-foreground">{review.comment}</p>
                    </div>
                  ))}
                  {approvedReviews.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      No reviews yet. Be the first to share your experience!
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          </div>

          {/* Addons Sidebar if exists */}
          <div className="space-y-6">
            {project.addons && project.addons.length > 0 && (
              <Card className="bg-gradient-to-br from-primary/5 to-transparent border-primary/20 shadow-lg sticky top-24">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Recommended Add-ons
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {project.addons.map((addon, idx) => (
                    <div key={idx} className="flex justify-between items-start p-3 bg-background rounded-lg border shadow-sm">
                      <div>
                        <div className="font-semibold">{addon.name}</div>
                        <div className="text-xs text-muted-foreground">{addon.description}</div>
                      </div>
                      <div className="font-bold text-primary">{formatCurrency(addon.price)}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <div className="mt-16 md:mt-24">
            <div className="mb-8">
              <h2 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-2" data-testid="text-related-heading">
                <Sparkles className="h-6 w-6 text-primary" />
                {firstCategory ? `More ${firstCategory.name || firstCategory}` : 'Related Products'}
              </h2>
              <p className="text-muted-foreground">Discover more effective solutions</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProjects.map((relatedProject) => (
                <ProjectCard key={relatedProject.id} project={relatedProject} />
              ))}
            </div>
          </div>
        )}

        {/* Demo Video Dialog */}
        <Dialog open={showDemoDialog} onOpenChange={setShowDemoDialog}>
          <DialogContent className="sm:max-w-6xl w-[95vw] max-h-[95vh] p-0 gap-0 overflow-hidden">
            <DialogHeader className="px-6 pt-6 pb-4 border-b">
              <div className="flex items-center justify-between">
                <DialogTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                  <Play className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  Project Demo
                </DialogTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowDemoDialog(false)}
                  className="h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </DialogHeader>
            {embedUrl && (
              <div className="relative w-full bg-black" style={{ paddingBottom: '56.25%' }}>
                <iframe
                  src={embedUrl}
                  title="Project Demo"
                  className="absolute top-0 left-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  frameBorder="0"
                  data-testid="iframe-demo-video"
                />
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Review Dialog */}
        <ReviewDialog
          open={showReviewDialog}
          onOpenChange={setShowReviewDialog}
          projectId={projectId}
          orderId={null}
          userName="Guest User"
          email="guest@example.com"
          onSuccess={() => {
            // Refresh reviews after submission
            queryClient.invalidateQueries({ queryKey: [`/api/reviews/project/${projectId}`] });
          }}
        />
      </div>
    </div>
  );
}
