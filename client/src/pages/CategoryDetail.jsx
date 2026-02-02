import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import ProjectCard from "@/components/ProjectCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Folder } from "lucide-react";

export default function CategoryDetail() {
  const [, params] = useRoute("/category/:id");
  const categoryId = params?.id;

  const { data: category, isLoading: categoryLoading, error: categoryError } = useQuery({
    queryKey: [`/api/categories/${categoryId}`],
    enabled: !!categoryId,
    retry: 1,
    staleTime: 60000, // Cache for 1 minute
  });

  const { data: allProjects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const categoryProjects = allProjects.filter(p => 
    p.categories?.some(cat => (cat.id || cat) === categoryId)
  );

  if (categoryLoading) {
    return (
      <div className="min-h-screen bg-background py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <Skeleton className="h-10 w-32 mb-8" />
          <Skeleton className="h-20 w-full mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-96 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" data-testid="text-not-found">
            {categoryError ? 'Error Loading Category' : 'Category Not Found'}
          </h1>
          {categoryError && (
            <p className="text-muted-foreground mb-4">
              {categoryError.message || 'An error occurred while loading the category'}
            </p>
          )}
          <Link href="/categories">
            <Button data-testid="button-back">Back to Categories</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Back Button */}
        <div className="mb-8">
          <Link href="/categories">
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Categories
            </Button>
          </Link>
        </div>

        {/* Category Header */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
              <Folder className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold" data-testid="text-category-name">
                {category.name}
              </h1>
              <Badge variant="secondary" className="mt-2" data-testid="badge-project-count">
                {categoryProjects.length} {categoryProjects.length === 1 ? 'Project' : 'Projects'}
              </Badge>
            </div>
          </div>
          {category.description && (
            <p className="text-lg text-muted-foreground max-w-3xl" data-testid="text-category-description">
              {category.description}
            </p>
          )}
        </div>

        {/* Projects Grid */}
        {projectsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-video w-full" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        ) : categoryProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categoryProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg mb-4" data-testid="text-no-projects">
              No projects in this category yet
            </p>
            <Link href="/projects">
              <Button data-testid="button-browse-all">Browse All Projects</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
