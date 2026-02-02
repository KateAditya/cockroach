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
import { Plus, Trash2, Folder, LayoutDashboard } from "lucide-react";
import { Link } from "wouter";

export default function AdminCategories() {
  const { toast } = useToast();
  const [newCategory, setNewCategory] = useState({ name: "", description: "", priority: 0, parentId: "" });

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["/api/categories"],
  });

  // Flatten categories to get all (including subcategories) for parent selection
  const flattenCategories = (cats, result = []) => {
    cats.forEach(cat => {
      result.push(cat);
      if (cat.subcategories && cat.subcategories.length > 0) {
        flattenCategories(cat.subcategories, result);
      }
    });
    return result;
  };

  const allCategoriesFlat = flattenCategories(categories);
  const rootCategories = categories.filter(cat => !cat.parentId);

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      return await apiRequest("POST", "/api/categories", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      setNewCategory({ name: "", description: "", priority: 0, parentId: "" });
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
      const categoryData = {
        name: newCategory.name.trim(),
        description: newCategory.description.trim() || null,
        priority: newCategory.priority || 0,
        parentId: newCategory.parentId || null,
      };
      createMutation.mutate(categoryData);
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
    // Projects have a many-to-many relationship with categories
    // Each project has a categories array
    return projects.filter(p => {
      if (p.categories && Array.isArray(p.categories)) {
        return p.categories.some(cat => (cat.id || cat) === categoryId);
      }
      return false;
    }).length;
  };

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="max-w-5xl mx-auto px-4 md:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2" data-testid="text-page-title">
              Categories
            </h1>
            <p className="text-muted-foreground" data-testid="text-page-subtitle">
              {categories.length} {categories.length === 1 ? 'category' : 'categories'} total
            </p>
          </div>
          <Link href="/admin/dashboard">
            <Button variant="outline" data-testid="button-dashboard">
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </Link>
        </div>

        <div className="grid gap-8">
          {/* Add New Category */}
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-add-category-title">Add New Category</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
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

                  <div className="space-y-2">
                    <Label htmlFor="parentId" data-testid="label-parent">
                      Parent Category (Optional)
                    </Label>
                    <select
                      id="parentId"
                      value={newCategory.parentId}
                      onChange={(e) => setNewCategory({ ...newCategory, parentId: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      data-testid="select-parent"
                    >
                      <option value="">None (Root Category)</option>
                      {rootCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-muted-foreground">
                      Select a parent to create a subcategory
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priority" data-testid="label-priority">
                      Priority (0-999)
                    </Label>
                    <Input
                      id="priority"
                      type="number"
                      min="0"
                      max="999"
                      value={newCategory.priority}
                      onChange={(e) => setNewCategory({ ...newCategory, priority: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                      data-testid="input-priority"
                    />
                    <p className="text-xs text-muted-foreground">
                      Higher priority = shown first
                    </p>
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
                      <div key={category.id} className="space-y-2">
                        {/* Main Category */}
                        <div
                          className="flex items-center justify-between p-4 border rounded-lg hover-elevate bg-background"
                          data-testid={`category-item-${category.id}`}
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                              <Folder className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-lg" data-testid={`text-name-${category.id}`}>
                                  {category.name}
                                </h3>
                                <Badge variant="outline" className="text-xs">
                                  Priority: {category.priority || 0}
                                </Badge>
                              </div>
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

                          <div className="flex items-center gap-3 flex-shrink-0">
                            <Input
                              type="number"
                              min="0"
                              max="999"
                              value={category.priority || 0}
                              onChange={(e) => {
                                const newPriority = parseInt(e.target.value) || 0;
                                // Only send the fields that need to be updated
                                apiRequest("PUT", `/api/categories/${category.id}`, {
                                  priority: newPriority
                                }).then(() => {
                                  queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
                                  toast({
                                    title: "Priority Updated",
                                    description: `Priority updated to ${newPriority}`,
                                  });
                                }).catch((error) => {
                                  console.error("Priority update error:", error);
                                  toast({
                                    title: "Error",
                                    description: error.message || "Failed to update priority",
                                    variant: "destructive",
                                  });
                                });
                              }}
                              className="w-20"
                              data-testid={`input-priority-${category.id}`}
                            />
                            <Button
                              variant="destructive"
                              size="icon"
                              onClick={() => handleDelete(category)}
                              disabled={deleteMutation.isPending || projectCount > 0}
                              className="h-9 w-9"
                              title={projectCount > 0 ? `Cannot delete: ${projectCount} projects using this category` : "Delete category"}
                              data-testid={`button-delete-${category.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        
                        {/* Subcategories */}
                        {category.subcategories && category.subcategories.length > 0 && (
                          <div className="ml-8 space-y-2 border-l-2 border-primary/20 pl-4">
                            {category.subcategories.map((subcategory) => {
                              const subProjectCount = getCategoryProjectCount(subcategory.id);
                              return (
                                <div
                                  key={subcategory.id}
                                  className="flex items-center justify-between p-3 border rounded-lg hover-elevate bg-muted/30"
                                  data-testid={`subcategory-item-${subcategory.id}`}
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/5">
                                      <Folder className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <h4 className="font-medium text-sm" data-testid={`text-name-${subcategory.id}`}>
                                          {subcategory.name}
                                        </h4>
                                        <Badge variant="outline" className="text-xs">
                                          Priority: {subcategory.priority || 0}
                                        </Badge>
                                      </div>
                                      {subcategory.description && (
                                        <p className="text-xs text-muted-foreground" data-testid={`text-description-${subcategory.id}`}>
                                          {subcategory.description}
                                        </p>
                                      )}
                                      <Badge variant="secondary" className="mt-1 text-xs" data-testid={`badge-count-${subcategory.id}`}>
                                        {subProjectCount} {subProjectCount === 1 ? 'project' : 'projects'}
                                      </Badge>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3 flex-shrink-0">
                                    <Input
                                      type="number"
                                      min="0"
                                      max="999"
                                      value={subcategory.priority || 0}
                                      onChange={(e) => {
                                        const newPriority = parseInt(e.target.value) || 0;
                                        // Only send the priority field that needs to be updated
                                        apiRequest("PUT", `/api/categories/${subcategory.id}`, {
                                          priority: newPriority
                                        }).then(() => {
                                          queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
                                          toast({
                                            title: "Priority Updated",
                                            description: `Priority updated to ${newPriority}`,
                                          });
                                        }).catch((error) => {
                                          console.error("Subcategory priority update error:", error);
                                          toast({
                                            title: "Error",
                                            description: error.message || "Failed to update priority",
                                            variant: "destructive",
                                          });
                                        });
                                      }}
                                      className="w-20"
                                      data-testid={`input-priority-${subcategory.id}`}
                                    />
                                    <Button
                                      variant="destructive"
                                      size="icon"
                                      onClick={() => handleDelete(subcategory)}
                                      disabled={deleteMutation.isPending || subProjectCount > 0}
                                      className="h-9 w-9"
                                      title={subProjectCount > 0 ? `Cannot delete: ${subProjectCount} projects using this subcategory` : "Delete subcategory"}
                                      data-testid={`button-delete-${subcategory.id}`}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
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
