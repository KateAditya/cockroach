import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Star, MessageSquare, Sparkles } from "lucide-react";

export default function ReviewDialog({ open, onOpenChange, projectId, orderId, userName, email, onSuccess }) {
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  // Reset form when dialog closes
  const handleOpenChange = (isOpen) => {
    if (!isOpen) {
      setRating(0);
      setHoverRating(0);
      setComment("");
    }
    onOpenChange(isOpen);
  };

  const createReviewMutation = useMutation({
    mutationFn: async (reviewData) => {
      return await apiRequest("POST", "/api/reviews", reviewData);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      queryClient.invalidateQueries({ queryKey: [`/api/reviews/project/${projectId}`] });
      toast({
        title: "Review Submitted",
        description: "Thank you for your feedback! Your review is pending approval.",
      });
      setRating(0);
      setHoverRating(0);
      setComment("");
      handleOpenChange(false);
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit review",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast({
        title: "Rating Required",
        description: "Please select a rating",
        variant: "destructive",
      });
      return;
    }

    createReviewMutation.mutate({
      projectId,
      orderId,
      userName,
      email,
      rating,
      comment: comment.trim() || null,
    });
  };

  const getRatingLabel = (rating) => {
    const labels = {
      1: "Poor",
      2: "Fair",
      3: "Good",
      4: "Very Good",
      5: "Excellent"
    };
    return labels[rating] || "";
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <MessageSquare className="h-5 w-5 text-primary" />
            Give Your Feedback
          </DialogTitle>
          <DialogDescription className="text-base">
            Share your experience and help others make informed decisions
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Star Rating Section */}
          <div className="space-y-4 p-4 bg-muted/30 rounded-lg border">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-primary" />
              <Label className="text-base font-semibold">Rate Your Experience *</Label>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isActive = star <= (hoverRating || rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => {
                        setRating(star);
                        setHoverRating(star); // Keep hover state on click for better UX
                      }}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(rating)} // Keep selected rating visible
                      className="focus:outline-none transition-all duration-200 hover:scale-125 active:scale-95 cursor-pointer"
                      aria-label={`Rate ${star} star${star !== 1 ? 's' : ''}`}
                    >
                      <Star
                        className={`h-10 w-10 transition-all duration-200 ${
                          isActive
                            ? "fill-yellow-400 text-yellow-400 drop-shadow-lg scale-110"
                            : "fill-gray-300 text-gray-300"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              {rating > 0 && (
                <div className="text-center">
                  <p className="text-lg font-semibold text-primary">
                    {rating} {rating === 1 ? "Star" : "Stars"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {getRatingLabel(rating)}
                  </p>
                </div>
              )}
              {rating === 0 && (
                <p className="text-sm text-muted-foreground text-center">
                  Click on a star to rate
                </p>
              )}
            </div>
          </div>

          <Separator />

          {/* Comment Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="comment" className="text-base font-semibold">
                Write Your Review (Optional)
              </Label>
            </div>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us what you liked, what could be improved, or any other thoughts about this project..."
              rows={5}
              maxLength={500}
              className="resize-none"
            />
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Your feedback helps other customers
              </p>
              <p className="text-xs text-muted-foreground">
                {comment.length}/500 characters
              </p>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                handleOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createReviewMutation.isPending || rating === 0}
              className="min-w-[120px]"
            >
              {createReviewMutation.isPending ? (
                "Submitting..."
              ) : (
                <>
                  <Star className="h-4 w-4 mr-2" />
                  Submit Review
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

