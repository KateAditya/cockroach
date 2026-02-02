import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tag, ArrowRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { motion } from "framer-motion";

export default function ProjectCard({ project }) {
  const originalPrice = parseFloat(project.price);
  const discountPercent = parseFloat(project.discount || 0);
  const discountedPrice = originalPrice - (originalPrice * discountPercent / 100);
  const hasDiscount = discountPercent > 0;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 group" data-testid={`card-project-${project.id}`}>
        <div className="relative aspect-video overflow-hidden bg-muted">
          <img
            src={project.imageUrl || '/placeholder.svg?height=200&width=400'}
            alt={project.title}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
            data-testid={`img-project-${project.id}`}
          />
          {hasDiscount && (
            <Badge variant="destructive" className="absolute top-3 right-3 font-bold px-3 py-1" data-testid={`badge-discount-${project.id}`}>
              {discountPercent}% OFF
            </Badge>
          )}
        </div>

        <CardHeader className="pb-3">
          <h3 className="font-semibold text-xl line-clamp-2 group-hover:text-primary transition-colors" data-testid={`text-title-${project.id}`}>
            {project.title}
          </h3>
        </CardHeader>

        <CardContent className="space-y-3 pb-4">
          <p className="text-sm text-muted-foreground line-clamp-3" data-testid={`text-description-${project.id}`}>
            {project.description}
          </p>

          <div className="flex flex-wrap gap-2">
            {project.techStack.slice(0, 4).map((tech, index) => (
              <Badge key={index} variant="outline" className="text-xs border-primary/20" data-testid={`badge-tech-${project.id}-${index}`}>
                {tech}
              </Badge>
            ))}
            {project.techStack.length > 4 && (
              <Badge variant="outline" className="text-xs border-primary/20" data-testid={`badge-more-tech-${project.id}`}>
                +{project.techStack.length - 4}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 pt-2">
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through" data-testid={`text-original-price-${project.id}`}>
                {formatCurrency(originalPrice)}
              </span>
            )}
            <span className="text-2xl font-bold text-primary" data-testid={`text-price-${project.id}`}>
              {formatCurrency(discountedPrice)}
            </span>
          </div>
        </CardContent>

        <CardFooter>
          <Link href={`/project/${project.id}`} className="w-full">
            <Button className="w-full hover:bg-primary/90 transition-colors" data-testid={`button-view-details-${project.id}`}>
              View Details
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </motion.div>
  );
}