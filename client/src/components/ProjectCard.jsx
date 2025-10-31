import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tag } from "lucide-react";

export default function ProjectCard({ project }) {
  const originalPrice = parseFloat(project.price);
  const discountPercent = parseFloat(project.discount || 0);
  const discountedPrice = originalPrice - (originalPrice * discountPercent / 100);
  const hasDiscount = discountPercent > 0;

  return (
    <Card className="overflow-hidden hover-elevate transition-all duration-200 hover:-translate-y-1 group" data-testid={`card-project-${project.id}`}>
      <div className="relative aspect-video overflow-hidden bg-muted">
        <img
          src={project.imageUrl}
          alt={project.title}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
          data-testid={`img-project-${project.id}`}
        />
        {hasDiscount && (
          <div className="absolute top-3 right-3">
            <Badge variant="destructive" className="font-bold" data-testid={`badge-discount-${project.id}`}>
              {discountPercent}% OFF
            </Badge>
          </div>
        )}
      </div>

      <CardHeader className="pb-3">
        <h3 className="font-semibold text-xl line-clamp-2 group-hover:text-primary transition-colors" data-testid={`text-title-${project.id}`}>
          {project.title}
        </h3>
      </CardHeader>

      <CardContent className="space-y-3 pb-4">
        <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-description-${project.id}`}>
          {project.description}
        </p>

        <div className="flex flex-wrap gap-2">
          {project.techStack.slice(0, 3).map((tech, index) => (
            <Badge key={index} variant="secondary" className="text-xs" data-testid={`badge-tech-${project.id}-${index}`}>
              <Tag className="h-3 w-3 mr-1" />
              {tech}
            </Badge>
          ))}
          {project.techStack.length > 3 && (
            <Badge variant="secondary" className="text-xs" data-testid={`badge-more-tech-${project.id}`}>
              +{project.techStack.length - 3} more
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2 pt-2">
          {hasDiscount && (
            <span className="text-sm text-muted-foreground line-through" data-testid={`text-original-price-${project.id}`}>
              ${originalPrice.toFixed(2)}
            </span>
          )}
          <span className="text-2xl font-bold text-primary" data-testid={`text-price-${project.id}`}>
            ${discountedPrice.toFixed(2)}
          </span>
        </div>
      </CardContent>

      <CardFooter>
        <Link href={`/project/${project.id}`}>
          <Button className="w-full" data-testid={`button-view-details-${project.id}`}>
            View Details
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
