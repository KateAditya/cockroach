import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/utils";
import { X, Plus } from "lucide-react";

export default function ProjectForm({ project, isEdit = false }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    title: project?.title || "",
    description: project?.description || "",
    price: project?.price || "",
    discount: project?.discount || "",
    imageUrl: project?.imageUrl || "",
    fileUrl: project?.fileUrl || "",
    categories: project?.categories || [],
    techStack: project?.techStack || [],
    addons: project?.addons || []
  });

  const [newAddon, setNewAddon] = useState({ name: "", price: "", fileUrl: "" });
  const [newTech, setNewTech] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [showNewCategory, setShowNewCategory] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (categoryData) => {
      return await apiRequest("POST", "/api/categories", categoryData);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      setFormData({ ...formData, categoryId: data.id });
      setNewCategory("");
      setShowNewCategory(false);
      toast({
        title: "Category Created",
        description: `${data.name} has been added`,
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

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (isEdit) {
        return await apiRequest("PUT", `/api/projects/${project.id}`, data);
      } else {
        return await apiRequest("POST", "/api/projects", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: isEdit ? "Project Updated" : "Project Created",
        description: `${formData.title} has been ${isEdit ? "updated" : "created"} successfully`,
      });
      setLocation("/admin/projects");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || `Failed to ${isEdit ? "update" : "create"} project`,
        variant: "destructive",
      });
    },
  });

  const addTech = () => {
    if (newTech.trim() && !formData.techStack.includes(newTech.trim())) {
      setFormData({
        ...formData,
        techStack: [...formData.techStack, newTech.trim()],
      });
      setNewTech("");
    }
  };

  const removeTech = (tech) => {
    setFormData({
      ...formData,
      techStack: formData.techStack.filter(t => t !== tech),
    });
  };

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (newCategory.trim()) {
      createCategoryMutation.mutate({ name: newCategory.trim() });
    }
  };

  const handleNewCategory = () => {
    if (newCategory.trim()) {
      const categoryName = newCategory.trim();
      if (!formData.categories.includes(categoryName)) {
        setFormData({
          ...formData,
          categories: [...formData.categories, categoryName]
        });
        setNewCategory("");
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.price || formData.categories.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields and select at least one category",
        variant: "destructive",
      });
      return;
    }

    let customFields = {};
    try {
      if (formData.customFields) {
        customFields = JSON.parse(formData.customFields);
      }
    } catch (error) {
      toast({
        title: "Invalid JSON",
        description: "Custom fields must be valid JSON",
        variant: "destructive",
      });
      return;
    }

    const data = {
      ...formData,
      customFields,
      price: parseFloat(formData.price),
      discount: formData.discount ? parseFloat(formData.discount) : 0,
    };

    saveMutation.mutate(data);
  };

  return (
    <div className="max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle data-testid="text-form-title">
            {isEdit ? "Edit Project" : "Add New Project"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title" data-testid="label-title">
                Project Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="E-commerce Platform with React & Node.js"
                required
                data-testid="input-title"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" data-testid="label-description">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your project in detail..."
                rows={5}
                required
                data-testid="input-description"
              />
            </div>

            {/* Image URL */}
            <div className="space-y-2">
              <Label htmlFor="imageUrl" data-testid="label-image-url">
                Image URL (Google Drive Link) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                placeholder="https://drive.google.com/..."
                required
                data-testid="input-image-url"
              />
              <p className="text-xs text-muted-foreground">
                Upload image to Google Drive and paste the shareable link
              </p>
            </div>

            {/* ZIP URL */}
            <div className="space-y-2">
              <Label htmlFor="zipUrl" data-testid="label-zip-url">
                ZIP File URL (Google Drive Link) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="zipUrl"
                type="url"
                value={formData.zipUrl}
                onChange={(e) => setFormData({ ...formData, zipUrl: e.target.value })}
                placeholder="https://drive.google.com/..."
                required
                data-testid="input-zip-url"
              />
              <p className="text-xs text-muted-foreground">
                Upload project ZIP to Google Drive and paste the direct download link
              </p>
            </div>

            {/* Tech Stack */}
            <div className="space-y-3">
              <Label data-testid="label-tech-stack">
                Tech Stack <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  placeholder="e.g., React, Node.js, MongoDB"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTech();
                    }
                  }}
                  data-testid="input-tech-stack"
                />
                <Button type="button" onClick={addTech} data-testid="button-add-tech">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {formData.techStack.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.techStack.map((tech, index) => (
                    <Badge key={index} variant="secondary" data-testid={`badge-tech-${index}`}>
                      {tech}
                      <button
                        type="button"
                        onClick={() => removeTech(tech)}
                        className="ml-2 hover:text-destructive"
                        data-testid={`button-remove-tech-${index}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

              {/* Categories */}
            <div className="space-y-2">
              <Label htmlFor="categories" data-testid="label-category">
                Categories <span className="text-destructive">*</span>
              </Label>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {formData.categories.map((cat) => (
                    <Badge key={cat} variant="secondary" className="px-2 py-1">
                      {cat}
                      <button
                        type="button"
                        onClick={() => setFormData({
                          ...formData,
                          categories: formData.categories.filter(c => c !== cat)
                        })}
                        className="ml-2"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex gap-2">
                    <Select 
                      value="" 
                      onValueChange={(value) => {
                        if (value && !formData.categories.includes(value)) {
                          setFormData({
                            ...formData,
                            categories: [...formData.categories, value]
                          });
                        }
                      }}
                    >
                      <SelectTrigger className="w-full" data-testid="select-category">
                        <SelectValue placeholder="Add category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.map((category) => (
                          <SelectItem 
                            key={category.id} 
                            value={category.name}
                            disabled={formData.categories.includes(category.name)}
                          >
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {!showNewCategory ? (
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowNewCategory(true)}
                        data-testid="button-create-category"
                        className="w-full"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        New Category
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="Enter new category name"
                        data-testid="input-new-category"
                      />
                      <Button
                        type="button"
                        onClick={handleCreateCategory}
                        disabled={createCategoryMutation.isPending}
                        data-testid="button-save-category"
                      >
                        Save
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowNewCategory(false);
                          setNewCategory("");
                        }}
                        data-testid="button-cancel-category"
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>            {/* Price and Discount */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price" data-testid="label-price">
                  Price (INR) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="99.99"
                  required
                  data-testid="input-price"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discount" data-testid="label-discount">
                  Discount (%)
                </Label>
                <Input
                  id="discount"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.discount}
                  onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                  placeholder="0"
                  data-testid="input-discount"
                />
              </div>
            </div>

            {/* Price Preview */}
            {formData.price && (
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Price Preview:</p>
                <div className="flex items-center gap-3">
                  {formData.discount > 0 && (
                    <span className="text-lg text-muted-foreground line-through" data-testid="text-preview-original">
                      {formatCurrency(parseFloat(formData.price))}
                    </span>
                  )}
                  <span className="text-2xl font-bold text-primary" data-testid="text-preview-final">
                    {formatCurrency(parseFloat(formData.price) - (parseFloat(formData.price) * (parseFloat(formData.discount || 0) / 100)))}
                  </span>
                </div>
              </div>
            )}

            {/* Custom Fields (JSON) */}
            <div className="space-y-2">
              <Label htmlFor="customFields" data-testid="label-custom-fields">
                Custom Fields (JSON)
              </Label>
              <Textarea
                id="customFields"
                value={formData.customFields}
                onChange={(e) => setFormData({ ...formData, customFields: e.target.value })}
                placeholder='{"key": "value"}'
                rows={4}
                className="font-mono text-sm"
                data-testid="input-custom-fields"
              />
              <p className="text-xs text-muted-foreground">
                Optional: Add custom metadata in JSON format
              </p>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-6">
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                data-testid="button-submit"
              >
                {saveMutation.isPending
                  ? "Saving..."
                  : isEdit
                  ? "Update Project"
                  : "Create Project"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/admin/projects")}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
