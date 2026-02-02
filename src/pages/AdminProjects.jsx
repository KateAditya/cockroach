import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Edit, Trash2 } from "lucide-react";

export default function AdminProjects() {
  const { toast } = useToast();

  const { data: projects = [], isLoading } = useQuery({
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
    if (confirm(`Are you sure you want to delete "${project.title}"?`)) {
      deleteMutation.mutate(project.id);
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || "Unknown";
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
          <Link href="/admin/projects/new">
            <Button data-testid="button-add-project">
              <Plus className="h-4 w-4 mr-2" />
              Add Project
            </Button>
          </Link>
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
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          className="w-full h-full object-cover"
                          data-testid={`img-project-${project.id}`}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg mb-1 truncate" data-testid={`text-title-${project.id}`}>
                          {project.title}
                        </h3>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" data-testid={`badge-category-${project.id}`}>
                            {getCategoryName(project.categoryId)}
                          </Badge>
                          <span className="text-sm text-muted-foreground" data-testid={`text-price-${project.id}`}>
                            {hasDiscount && (
                              <span className="line-through mr-2">
                                ${originalPrice.toFixed(2)}
                              </span>
                            )}
                            <span className="font-semibold text-primary">
                              ${finalPrice.toFixed(2)}
                            </span>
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
