import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Folder } from "lucide-react";

export default function CategoryCard({ category, projectCount = 0 }) {
  return (
    <Link href={`/category/${category.id}`}>
      <Card className="hover-elevate active-elevate-2 transition-all duration-200 hover:-translate-y-1 cursor-pointer group" data-testid={`card-category-${category.id}`}>
        <CardContent className="p-8 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <Folder className="h-8 w-8 text-primary" />
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors" data-testid={`text-category-name-${category.id}`}>
              {category.name}
            </h3>
            {category.description && (
              <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-category-description-${category.id}`}>
                {category.description}
              </p>
            )}
          </div>
          
          <Badge variant="secondary" data-testid={`badge-project-count-${category.id}`}>
            {projectCount} {projectCount === 1 ? 'Project' : 'Projects'}
          </Badge>
        </CardContent>
      </Card>
    </Link>
  );
}
