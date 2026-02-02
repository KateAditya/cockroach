import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/utils";
import { Plus, Edit, Trash2, LayoutDashboard } from "lucide-react";

export default function AdminProjects() {
  const { toast } = useToast();

  const { data: projects = [], isLoading, error } = useQuery({
    queryKey: ["/api/projects"],
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return await apiRequest("DELETE", `/api/projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Project Deleted",
        description: "The project has been removed successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete project",
        variant: "destructive",
      });
    },
  });

  const handleDelete = (project) => {
    if (window.confirm(`Are you sure you want to delete "${project.title}"? This action cannot be undone.`)) {
      deleteMutation.mutate(project.id);
    }
  };

  const getCategoryName = (project) => {
    if (project.categories && Array.isArray(project.categories) && project.categories.length > 0) {
      // Handle categories array - can be objects with id/name or just ids
      const firstCategory = project.categories[0];
      const categoryId = typeof firstCategory === 'object' ? firstCategory.id : firstCategory;
      const categoryObj = categories.find(c => c.id === categoryId);
      return categoryObj?.name || (typeof firstCategory === 'object' ? firstCategory.name : 'Unknown');
    }
    if (project.categoryId) {
      const categoryObj = categories.find(c => c.id === project.categoryId);
      return categoryObj?.name || "Unknown";
    }
    return "No Category";
  };

  const getCategoryNames = (project) => {
    if (project.categories && Array.isArray(project.categories) && project.categories.length > 0) {
      return project.categories.map(cat => {
        const categoryId = typeof cat === 'object' ? cat.id : cat;
        const categoryObj = categories.find(c => c.id === categoryId);
        return categoryObj?.name || (typeof cat === 'object' ? cat.name : 'Unknown');
      }).join(', ');
    }
    return "No Category";
  };

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2" data-testid="text-page-title">
              Manage Projects
            </h1>
            <p className="text-muted-foreground" data-testid="text-page-subtitle">
              {projects.length} {projects.length === 1 ? 'project' : 'projects'} total
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/dashboard">
              <Button variant="outline" data-testid="button-dashboard">
                <LayoutDashboard className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <Link href="/admin/projects/new">
              <Button data-testid="button-add-project">
                <Plus className="h-4 w-4 mr-2" />
                Add Project
              </Button>
            </Link>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle data-testid="text-card-title">All Projects</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-destructive mb-4" data-testid="text-error">
                  Error loading projects: {error.message || "Unknown error"}
                </p>
                <Button 
                  onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/projects"] })}
                  data-testid="button-retry"
                >
                  Retry
                </Button>
              </div>
            ) : projects.length > 0 ? (
              <div className="space-y-4">
                {projects.map((project) => {
                  const originalPrice = parseFloat(project.price);
                  const discountPercent = parseFloat(project.discount || 0);
                  const finalPrice = originalPrice - (originalPrice * discountPercent / 100);
                  const hasDiscount = discountPercent > 0;

                  return (
                    <div
                      key={project.id}
                      className="flex items-center gap-4 p-4 border rounded-lg hover-elevate"
                      data-testid={`project-item-${project.id}`}
                    >
                      <div className="w-32 h-20 rounded-md overflow-hidden bg-muted flex-shrink-0">
                        {project.imageUrl ? (
                          <img
                            src={project.imageUrl}
                            alt={project.title}
                            className="w-full h-full object-cover"
                            data-testid={`img-project-${project.id}`}
                            onError={(e) => {
                              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="128" height="80" viewBox="0 0 128 80"%3E%3Crect fill="%23e5e7eb" width="128" height="80"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-family="Arial" font-size="12"%3ENo Image%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                            No Image
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg mb-1 truncate" data-testid={`text-title-${project.id}`}>
                          {project.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                          {project.description || "No description"}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" data-testid={`badge-category-${project.id}`}>
                            {getCategoryName(project)}
                          </Badge>
                          {project.categories && project.categories.length > 1 && (
                            <Badge variant="secondary" className="text-xs">
                              +{project.categories.length - 1} more
                            </Badge>
                          )}
                          {/* Tech Stack - Display actual tech names */}
                          {(() => {
                            const techStackData = project.techStack || project.tech_stack || [];
                            const techStack = Array.isArray(techStackData) 
                              ? techStackData.filter(t => t && t.trim())
                              : (techStackData ? [techStackData].filter(t => t && t.trim()) : []);
                            
                            return techStack.length > 0 && (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {techStack.slice(0, 3).map((tech, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs" data-testid={`badge-tech-${project.id}-${index}`}>
                                    {tech}
                                  </Badge>
                                ))}
                                {techStack.length > 3 && (
                                  <Badge variant="secondary" className="text-xs">
                                    +{techStack.length - 3} more
                                  </Badge>
                                )}
                              </div>
                            );
                          })()}
                          <span className="text-sm text-muted-foreground" data-testid={`text-price-${project.id}`}>
                            {hasDiscount && (
                              <span className="line-through mr-2">
                                {formatCurrency(originalPrice)}
                              </span>
                            )}
                            <span className="font-semibold text-primary">
                              {formatCurrency(finalPrice)}
                            </span>
                            {hasDiscount && (
                              <span className="ml-2 text-xs text-green-600">
                                ({discountPercent}% off)
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link href={`/admin/projects/${project.id}/edit`}>
                          <Button variant="outline" size="sm" data-testid={`button-edit-${project.id}`}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(project)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${project.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4" data-testid="text-no-projects">
                  No projects yet
                </p>
                <Link href="/admin/projects/new">
                  <Button data-testid="button-add-first-project">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Project
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
