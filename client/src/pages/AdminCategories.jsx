import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Trash2, Folder } from "lucide-react";

export default function AdminCategories() {
  const { toast } = useToast();
  const [newCategory, setNewCategory] = useState({ name: "", description: "" });

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      return await apiRequest("POST", "/api/categories", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      setNewCategory({ name: "", description: "" });
      toast({
        title: "Category Created",
        description: "New category has been added successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create category",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return await apiRequest("DELETE", `/api/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Category Deleted",
        description: "The category has been removed successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete category",
        variant: "destructive",
      });
    },
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (newCategory.name.trim()) {
      createMutation.mutate(newCategory);
    }
  };

  const handleDelete = (category) => {
    const projectCount = projects.filter(p => p.categoryId === category.id).length;
    if (projectCount > 0) {
      toast({
        title: "Cannot Delete",
        description: `This category has ${projectCount} projects. Please delete or reassign them first.`,
        variant: "destructive",
      });
      return;
    }

    if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
      deleteMutation.mutate(category.id);
    }
  };

  const getCategoryProjectCount = (categoryId) => {
    return projects.filter(p => p.categoryId === categoryId).length;
  };

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="max-w-5xl mx-auto px-4 md:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-page-title">
            Categories
          </h1>
          <p className="text-muted-foreground" data-testid="text-page-subtitle">
            {categories.length} {categories.length === 1 ? 'category' : 'categories'} total
          </p>
        </div>

        <div className="grid gap-8">
          {/* Add New Category */}
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-add-category-title">Add New Category</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" data-testid="label-name">
                      Category Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      value={newCategory.name}
                      onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                      placeholder="E-commerce"
                      required
                      data-testid="input-name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" data-testid="label-description">
                      Description
                    </Label>
                    <Input
                      id="description"
                      value={newCategory.description}
                      onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                      placeholder="Online shopping platforms"
                      data-testid="input-description"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="button-create"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {createMutation.isPending ? "Creating..." : "Create Category"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Categories List */}
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-all-categories-title">All Categories</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : categories.length > 0 ? (
                <div className="space-y-4">
                  {categories.map((category) => {
                    const projectCount = getCategoryProjectCount(category.id);
                    return (
                      <div
                        key={category.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                        data-testid={`category-item-${category.id}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                            <Folder className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg" data-testid={`text-name-${category.id}`}>
                              {category.name}
                            </h3>
                            {category.description && (
                              <p className="text-sm text-muted-foreground" data-testid={`text-description-${category.id}`}>
                                {category.description}
                              </p>
                            )}
                            <Badge variant="secondary" className="mt-1" data-testid={`badge-count-${category.id}`}>
                              {projectCount} {projectCount === 1 ? 'project' : 'projects'}
                            </Badge>
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(category)}
                          disabled={deleteMutation.isPending || projectCount > 0}
                          data-testid={`button-delete-${category.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground" data-testid="text-no-categories">
                    No categories yet. Create one above to get started.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
