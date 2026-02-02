import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Star, Heart, Play, X } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { motion } from "framer-motion";
import { useCart } from "@/contexts/CartContext";

export default function ProjectCard({ project }) {
  const { addToCart, isAddingToCart } = useCart();
  const [showDemoDialog, setShowDemoDialog] = useState(false);
  const originalPrice = parseFloat(project.price);
  const discountPercent = parseFloat(project.discount || 0);
  const discountedPrice = originalPrice - (originalPrice * discountPercent / 100);
  const hasDiscount = discountPercent > 0;

  const handleAddToCart = () => {
    // Use the first quantity option as default if available
    const defaultQuantityOption = project.quantities?.[0] || {
      value: 1,
      unit: "unit",
      price: project.price,
      sufficientFor: "Single Use"
    };

    addToCart({
      projectId: project.id,
      project: project,
      quantityOption: defaultQuantityOption,
      selectedAddons: [],
      quantity: 1
    });
  };

  // Fetch reviews for rating
  const { data: reviews = [] } = useQuery({
    queryKey: [`/api/reviews/project/${project.id}`],
    enabled: !!project.id,
  });

  const approvedReviews = reviews.filter(r => r.status === 'approved');
  const averageRating = approvedReviews.length > 0
    ? approvedReviews.reduce((sum, r) => sum + parseFloat(r.rating || 0), 0) / approvedReviews.length
    : 0;
  const totalReviews = approvedReviews.length;

  // Get demo URL and convert to embed format if YouTube
  const demoUrl = project.demoUrl || project.demo_url;
  const getYouTubeEmbedUrl = (url) => {
    if (!url || typeof url !== 'string') return null;

    const cleanUrl = url.trim();
    let videoId = null;

    if (cleanUrl.includes('youtube.com/watch')) {
      const match = cleanUrl.match(/[?&]v=([^&\n?#]+)/);
      if (match && match[1]) videoId = match[1];
    } else if (cleanUrl.includes('youtu.be/')) {
      const match = cleanUrl.match(/youtu\.be\/([^?\n&#]+)/);
      if (match && match[1]) videoId = match[1];
    } else if (cleanUrl.includes('youtube.com/embed/')) {
      const match = cleanUrl.match(/embed\/([^?\n&#]+)/);
      if (match && match[1]) videoId = match[1];
    } else if (cleanUrl.includes('youtube.com/v/')) {
      const match = cleanUrl.match(/\/v\/([^?\n&#]+)/);
      if (match && match[1]) videoId = match[1];
    }

    if (videoId) {
      videoId = videoId.split('&')[0].split('?')[0];
      // Add YouTube embed parameters for better controls and quality settings
      return `https://www.youtube.com/embed/${videoId}?enablejsapi=1&origin=${window.location.origin}&modestbranding=1&rel=0&controls=1&showinfo=0&fs=1&iv_load_policy=3&cc_load_policy=0&playsinline=1`;
    }

    return null;
  };

  const embedUrl = demoUrl ? getYouTubeEmbedUrl(demoUrl) : null;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className="w-full"
    >
      <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group h-full flex flex-col bg-zinc-900 border border-zinc-800 hover:border-red-500/50 rounded-lg w-full" data-testid={`card-project-${project.id}`}>
        {/* Image - Exact Furniture Store Style with Wishlist Icon */}
        <div className="relative aspect-square overflow-hidden bg-zinc-800">
          <Link href={`/project/${project.id}`}>
            <img
              src={project.imageUrl || '/placeholder.svg?height=200&width=200'}
              alt={project.title}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300 cursor-pointer"
              data-testid={`img-project-${project.id}`}
            />
          </Link>
          {/* Wishlist Icon - Top Right Corner */}
          <button
            className="absolute top-3 right-3 p-2 rounded-full bg-zinc-800/90 backdrop-blur-sm shadow-sm hover:bg-zinc-700 transition-colors opacity-0 group-hover:opacity-100"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // Wishlist functionality can be added here
            }}
            data-testid={`button-wishlist-${project.id}`}
          >
            <Heart className="h-4 w-4 text-gray-300 hover:text-red-500 transition-colors" />
          </button>
          {hasDiscount && (
            <Badge variant="destructive" className="absolute top-2 left-2 font-bold px-2 py-1 text-xs" data-testid={`badge-discount-${project.id}`}>
              {discountPercent}% OFF
            </Badge>
          )}
        </div>

        <CardHeader className="pb-3 pt-5 px-5 flex-1">
          <Link href={`/project/${project.id}`}>
            <h3 className="font-semibold text-base text-white line-clamp-2 group-hover:text-red-500 transition-colors cursor-pointer mb-2" data-testid={`text-title-${project.id}`}>
              {project.title}
            </h3>
          </Link>

          {/* Rating - Exact Furniture Store Style (★★★★☆ (10)) */}
          {totalReviews > 0 && averageRating > 0 ? (
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const numRating = typeof averageRating === 'number' ? averageRating : parseFloat(averageRating) || 0;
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
              <span className="text-sm text-gray-400">
                ({totalReviews})
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="h-4 w-4 fill-gray-300 text-gray-300" />
                ))}              </div>
              <span className="text-sm text-gray-500">(0)</span>
            </div>
          )}
        </CardHeader>

        <CardContent className="pb-5 pt-0 px-5 space-y-3">
          {/* Price - Exact Furniture Store Style */}
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline">
              {discountedPrice === 0 ? (
                <span className="text-lg font-bold text-green-600 dark:text-green-500" data-testid={`text-price-${project.id}`}>
                  FREE
                </span>
              ) : (
                <>
                  <span className="text-lg font-bold text-gray-900 dark:text-foreground" data-testid={`text-price-${project.id}`}>
                    {formatCurrency(discountedPrice)}
                  </span>
                  {hasDiscount && (
                    <span className="ml-2 text-sm text-gray-500 dark:text-muted-foreground line-through" data-testid={`text-original-price-${project.id}`}>
                      {formatCurrency(originalPrice)}
                    </span>
                  )}
                </>
              )}
            </div>

            <Button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleAddToCart();
              }}
              size="sm"
              variant="secondary"
              className="bg-red-600 hover:bg-red-700 text-white h-8 px-3 text-xs rounded-full transition-all"
              disabled={isAddingToCart}
            >
              {isAddingToCart ? "..." : "Add"}
            </Button>
          </div>

          {/* Demo Button - Animated, only show if demoUrl exists */}
          {embedUrl && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowDemoDialog(true);
                }}
                variant="outline"
                size="sm"
                className="w-full group border-zinc-700 hover:bg-zinc-800 transition-all h-8 text-xs"
                data-testid={`button-demo-${project.id}`}
              >
                <Play className="h-3 w-3 mr-2 group-hover:scale-110 transition-transform" />
                <span className="font-medium">View Demo</span>
              </Button>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Demo Video Dialog */}
      {embedUrl && (
        <Dialog open={showDemoDialog} onOpenChange={setShowDemoDialog}>
          <DialogContent className="sm:max-w-6xl w-[95vw] max-h-[95vh] p-0 gap-0 overflow-hidden">
            <DialogHeader className="px-6 pt-6 pb-4 border-b">
              <div className="flex items-center justify-between">
                <DialogTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                  <Play className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  {project.title} - Demo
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
            <div className="relative w-full bg-black" style={{ paddingBottom: '56.25%' }}>
              <iframe
                src={embedUrl}
                title={`${project.title} Demo`}
                className="absolute top-0 left-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                frameBorder="0"
                data-testid={`iframe-demo-${project.id}`}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </motion.div>
  );
}
