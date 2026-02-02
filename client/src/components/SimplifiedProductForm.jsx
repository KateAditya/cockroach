// Simplified Product Form for Cockroach Paste Site
import { useState, useEffect, useRef } from "react";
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
import { X, Plus, Upload, LinkIcon, Image, Video, GripVertical, Trash2 } from "lucide-react";

export default function SimplifiedProductForm({ project, isEdit = false }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // File input refs
  const imageFileInputRef = useRef(null);
  const videoFileInputRef = useRef(null);
  const thumbnailFileInputRef = useRef(null);

  // Upload modes
  const [imageUploadMode, setImageUploadMode] = useState('link');
  const [videoUploadMode, setVideoUploadMode] = useState('link');
  const [thumbnailUploadMode, setThumbnailUploadMode] = useState('link');

  // Uploading states
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

  const [formData, setFormData] = useState({
    title: project?.title || "",
    description: project?.description || "",
    price: project?.price || "",
    discount: project?.discount || "",
    images: Array.isArray(project?.images) ? project.images : [],
    demoUrl: project?.demoUrl || "",
    videoUrl: project?.videoUrl || "",
    videoThumbnailUrl: project?.videoThumbnailUrl || "",
    quantities: Array.isArray(project?.quantities) ? project.quantities : [],
    categoryIds: project?.categories?.map(c => c.id || c) || [],
    addons: Array.isArray(project?.addons) ? project.addons : []
  });

  const [newImageUrl, setNewImageUrl] = useState("");
  const [newQuantity, setNewQuantity] = useState({ value: "", unit: "", sufficientFor: "", price: "" });
  const [editingQuantityIndex, setEditingQuantityIndex] = useState(null);
  const [newCategory, setNewCategory] = useState("");
  const [showNewCategory, setShowNewCategory] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: units = [] } = useQuery({
    queryKey: ["/api/units"],
  });

  // Flatten categories
  const flattenCategories = (cats, result = []) => {
    if (!cats || !Array.isArray(cats)) return result;
    cats.forEach(cat => {
      if (cat && cat.id) {
        result.push(cat);
        if (cat.subcategories && Array.isArray(cat.subcategories) && cat.subcategories.length > 0) {
          flattenCategories(cat.subcategories, result);
        }
      }
    });
    return result;
  };

  const allCategoriesFlat = flattenCategories(categories);

  // File upload handler
  const handleFileUpload = async (file, uploadType, setUploadingState) => {
    if (!file) return null;

    setUploadingState(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);
      formDataUpload.append('uploadType', uploadType);

      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataUpload
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const data = await response.json();
      return data.fileUrl;
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive"
      });
      return null;
    } finally {
      setUploadingState(false);
    }
  };

  // Handle image file upload (multiple)
  const handleImageFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await handleFileUpload(file, 'images', setUploadingImage);
      if (url) {
        setFormData({ ...formData, images: [...formData.images, url] });
        toast({
          title: "Image Added",
          description: "Image uploaded successfully"
        });
      }
    }
  };

  // Add image from link
  const handleAddImageUrl = () => {
    if (newImageUrl.trim()) {
      setFormData({ ...formData, images: [...formData.images, newImageUrl.trim()] });
      setNewImageUrl("");
      toast({
        title: "Image Added",
        description: "Image link added successfully"
      });
    }
  };

  // Remove image
  const handleRemoveImage = (index) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  // Move image up/down
  const moveImage = (index, direction) => {
    const newImages = [...formData.images];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newImages.length) {
      [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
      setFormData({ ...formData, images: newImages });
    }
  };

  // Handle video file upload
  const handleVideoFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await handleFileUpload(file, 'videos', setUploadingVideo);
      if (url) {
        setFormData({ ...formData, videoUrl: url });
        toast({
          title: "Video Uploaded",
          description: "Video uploaded successfully"
        });
      }
    }
  };

  // Handle thumbnail file upload
  const handleThumbnailFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await handleFileUpload(file, 'images', setUploadingThumbnail);
      if (url) {
        setFormData({ ...formData, videoThumbnailUrl: url });
        toast({
          title: "Thumbnail Uploaded",
          description: "Thumbnail uploaded successfully"
        });
      }
    }
  };

  // Handle quantity operations
  const handleAddQuantity = () => {
    if (!newQuantity.value || !newQuantity.unit || !newQuantity.sufficientFor || !newQuantity.price) {
      toast({
        title: "Missing Information",
        description: "Please fill in all quantity fields",
        variant: "destructive",
      });
      return;
    }

    const price = parseFloat(newQuantity.price);
    const value = parseFloat(newQuantity.value);
    if (isNaN(price) || price < 0 || isNaN(value) || value <= 0) {
      toast({
        title: "Invalid Values",
        description: "Price and value must be valid positive numbers",
        variant: "destructive",
      });
      return;
    }

    const quantityData = {
      value: value,
      unit: newQuantity.unit,
      sufficientFor: newQuantity.sufficientFor.trim(),
      price: price,
    };

    if (editingQuantityIndex !== null) {
      const updatedQuantities = [...formData.quantities];
      updatedQuantities[editingQuantityIndex] = quantityData;
      setFormData({ ...formData, quantities: updatedQuantities });
      setEditingQuantityIndex(null);
    } else {
      setFormData({
        ...formData,
        quantities: [...formData.quantities, quantityData],
      });
    }

    setNewQuantity({ value: "", unit: "", sufficientFor: "", price: "" });
    toast({
      title: editingQuantityIndex !== null ? "Quantity Updated" : "Quantity Added",
      description: `${value}${newQuantity.unit} option has been ${editingQuantityIndex !== null ? "updated" : "added"}`,
    });
  };

  const handleEditQuantity = (index) => {
    const qty = formData.quantities[index];
    setNewQuantity({
      value: qty.value.toString(),
      unit: qty.unit,
      sufficientFor: qty.sufficientFor,
      price: qty.price.toString(),
    });
    setEditingQuantityIndex(index);
  };

  const handleRemoveQuantity = (index) => {
    const updatedQuantities = formData.quantities.filter((_, i) => i !== index);
    setFormData({ ...formData, quantities: updatedQuantities });
    toast({
      title: "Quantity Removed",
      description: "Quantity option has been removed",
    });
  };

  const handleCancelEditQuantity = () => {
    setNewQuantity({ value: "", unit: "", sufficientFor: "", price: "" });
    setEditingQuantityIndex(null);
  };

  // Category creation
  const createCategoryMutation = useMutation({
    mutationFn: async (categoryData) => {
      return await apiRequest("POST", "/api/categories", categoryData);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      if (!formData.categoryIds.includes(data.id)) {
        setFormData({ ...formData, categoryIds: [...formData.categoryIds, data.id] });
      }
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

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (newCategory.trim()) {
      createCategoryMutation.mutate({ name: newCategory.trim() });
    }
  };

  // Save product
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
        title: isEdit ? "Product Updated" : "Product Created",
        description: `${formData.title} has been ${isEdit ? "updated" : "created"} successfully`,
      });
      setLocation("/admin/projects");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || `Failed to ${isEdit ? "update" : "create"} product`,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    const priceValue = formData.price === "" || formData.price === null ? null : parseFloat(formData.price);
    
    if (!formData.title || !formData.description || (priceValue === null || isNaN(priceValue)) || formData.images.length === 0 || formData.categoryIds.length === 0) {
      toast({
        title: "Validation Error",
        description: "Fill all required fields: title, description, price, at least one image, and one category.",
        variant: "destructive",
      });
      return;
    }

    if (parseFloat(formData.price) < 0) {
      toast({
        title: "Invalid Price",
        description: "Price cannot be negative.",
        variant: "destructive",
      });
      return;
    }

    const data = {
      title: formData.title,
      description: formData.description,
      images: formData.images,
      imageUrl: formData.images[0] || "", // First image as primary
      price: parseFloat(formData.price).toFixed(2),
      discount: formData.discount ? parseFloat(formData.discount).toFixed(2) : "0",
      demoUrl: formData.demoUrl || null,
      videoUrl: formData.videoUrl || null,
      videoThumbnailUrl: formData.videoThumbnailUrl || null,
      quantities: formData.quantities || [],
      categoryIds: formData.categoryIds,
      addons: formData.addons || [],
    };
    
    saveMutation.mutate(data);
  };

  return (
    <div className="max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>
            {isEdit ? "Edit Product" : "Add New Product"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Product Name */}
            <div className="space-y-2">
              <Label htmlFor="title">
                Product Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Premium Cockroach Paste"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your product in detail..."
                rows={5}
                required
              />
            </div>

            {/* Multiple Images Section */}
            <div className="space-y-4 border rounded-lg p-4 bg-muted/20">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  Product Images <span className="text-destructive">*</span>
                </Label>
                <span className="text-sm text-muted-foreground">
                  {formData.images.length} image(s)
                </span>
              </div>
              
              {/* Image List */}
              {formData.images.length > 0 && (
                <div className="space-y-2">
                  {formData.images.map((img, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 p-3 bg-background rounded-lg border"
                    >
                      <GripVertical className="h-5 w-5 text-muted-foreground cursor-move" />
                      <img
                        src={img}
                        alt={`Product ${index + 1}`}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1 truncate text-sm">{img}</div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => moveImage(index, 'up')}
                          disabled={index === 0}
                        >
                          ↑
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => moveImage(index, 'down')}
                          disabled={index === formData.images.length - 1}
                        >
                          ↓
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRemoveImage(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Image Controls */}
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={imageUploadMode === 'link' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setImageUploadMode('link')}
                  >
                    <LinkIcon className="h-4 w-4 mr-2" />
                    Link
                  </Button>
                  <Button
                    type="button"
                    variant={imageUploadMode === 'file' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setImageUploadMode('file')}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                </div>

                {imageUploadMode === 'link' ? (
                  <div className="flex gap-2">
                    <Input
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Paste image URL"
                    />
                    <Button type="button" onClick={handleAddImageUrl}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <input
                      ref={imageFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => imageFileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="w-full"
                    >
                      <Image className="h-4 w-4 mr-2" />
                      {uploadingImage ? 'Uploading...' : 'Choose Image File'}
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Quantities Section */}
            <div className="space-y-4 border rounded-lg p-4 bg-muted/20">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  Product Quantities
                </Label>
                <span className="text-sm text-muted-foreground">
                  {formData.quantities.length} option(s)
                </span>
              </div>

              {/* Existing Quantities */}
              {formData.quantities.length > 0 && (
                <div className="space-y-2">
                  {formData.quantities.map((qty, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-background rounded-lg border"
                    >
                      <div className="flex-1">
                        <div className="font-medium">
                          {qty.value}{qty.unit} - {formatCurrency(qty.price)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Sufficient for: {qty.sufficientFor}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditQuantity(index)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRemoveQuantity(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add/Edit Quantity Form */}
              <div className="space-y-4 border-t pt-4">
                <h4 className="font-semibold">
                  {editingQuantityIndex !== null ? "Edit Quantity" : "Add New Quantity"}
                </h4>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>Value *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newQuantity.value}
                      onChange={(e) => setNewQuantity({ ...newQuantity, value: e.target.value })}
                      placeholder="10"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Unit *</Label>
                    <Select
                      value={newQuantity.unit}
                      onValueChange={(value) => setNewQuantity({ ...newQuantity, unit: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {units.map((unit) => (
                          <SelectItem key={unit.id} value={unit.name}>
                            {unit.displayName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Sufficient For *</Label>
                    <Input
                      value={newQuantity.sufficientFor}
                      onChange={(e) => setNewQuantity({ ...newQuantity, sufficientFor: e.target.value })}
                      placeholder="1 BHK"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Price *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newQuantity.price}
                      onChange={(e) => setNewQuantity({ ...newQuantity, price: e.target.value })}
                      placeholder="99.99"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button type="button" onClick={handleAddQuantity}>
                    <Plus className="h-4 w-4 mr-2" />
                    {editingQuantityIndex !== null ? "Update" : "Add"} Quantity
                  </Button>
                  {editingQuantityIndex !== null && (
                    <Button type="button" variant="ghost" onClick={handleCancelEditQuantity}>
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <Label>
                Categories <span className="text-destructive">*</span>
              </Label>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {formData.categoryIds.map((catId) => {
                    const category = allCategoriesFlat?.find(c => c.id === catId);
                    if (!category) return null;
                    return (
                      <Badge key={catId} variant="secondary" className="px-2 py-1">
                        {category.name}
                        <button
                          type="button"
                          onClick={() => setFormData({
                            ...formData,
                            categoryIds: formData.categoryIds.filter(c => c !== catId)
                          })}
                          className="ml-2"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    );
                  })}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex gap-2">
                    <Select 
                      value="" 
                      onValueChange={(value) => {
                        if (value && !formData.categoryIds.includes(value)) {
                          setFormData({
                            ...formData,
                            categoryIds: [...formData.categoryIds, value]
                          });
                        }
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Add category" />
                      </SelectTrigger>
                      <SelectContent>
                        {allCategoriesFlat?.map((category) => (
                          <SelectItem 
                            key={category.id} 
                            value={category.id}
                            disabled={formData.categoryIds.includes(category.id)}
                          >
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {!showNewCategory ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowNewCategory(true)}
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      New Category
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="Category name"
                      />
                      <Button
                        type="button"
                        onClick={handleCreateCategory}
                        disabled={createCategoryMutation.isPending}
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
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Price and Discount */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">
                  Base Price (INR) <span className="text-destructive">*</span>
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
                />
                <p className="text-xs text-muted-foreground">
                  Base price (can be overridden by quantity prices)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="discount">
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
                />
              </div>
            </div>

            {/* Demo Video */}
            <div className="space-y-2">
              <Label htmlFor="demoUrl">
                Demo Video URL (YouTube Link) <span className="text-muted-foreground text-xs">(Optional)</span>
              </Label>
              <Input
                id="demoUrl"
                type="url"
                value={formData.demoUrl}
                onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </div>

            {/* Custom Video with Thumbnail */}
            <div className="space-y-4 border rounded-lg p-4 bg-muted/20">
              <Label className="text-base font-semibold">
                Custom Video with Thumbnail <span className="text-muted-foreground text-xs">(Optional)</span>
              </Label>

              <div className="space-y-2">
                <Label>Video File/Link</Label>
                <div className="flex gap-2 mb-2">
                  <Button
                    type="button"
                    variant={videoUploadMode === 'link' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setVideoUploadMode('link')}
                  >
                    <LinkIcon className="h-4 w-4 mr-2" />
                    Link
                  </Button>
                  <Button
                    type="button"
                    variant={videoUploadMode === 'file' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setVideoUploadMode('file')}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                </div>

                {videoUploadMode === 'link' ? (
                  <Input
                    type="url"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    placeholder="https://example.com/video.mp4"
                  />
                ) : (
                  <>
                    <input
                      ref={videoFileInputRef}
                      type="file"
                      accept="video/*"
                      onChange={handleVideoFileChange}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => videoFileInputRef.current?.click()}
                      disabled={uploadingVideo}
                      className="w-full"
                    >
                      <Video className="h-4 w-4 mr-2" />
                      {uploadingVideo ? 'Uploading...' : 'Choose Video File'}
                    </Button>
                    {formData.videoUrl && (
                      <div className="text-sm text-muted-foreground truncate">
                        Current: {formData.videoUrl}
                      </div>
                    )}
                  </>
                )}
              </div>

              {formData.videoUrl && (
                <div className="space-y-2 pt-2 border-t">
                  <Label>
                    Video Thumbnail <span className="text-destructive">*</span>
                  </Label>
                  <div className="flex gap-2 mb-2">
                    <Button
                      type="button"
                      variant={thumbnailUploadMode === 'link' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setThumbnailUploadMode('link')}
                    >
                      <LinkIcon className="h-4 w-4 mr-2" />
                      Link
                    </Button>
                    <Button
                      type="button"
                      variant={thumbnailUploadMode === 'file' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setThumbnailUploadMode('file')}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload
                    </Button>
                  </div>

                  {thumbnailUploadMode === 'link' ? (
                    <Input
                      type="url"
                      value={formData.videoThumbnailUrl}
                      onChange={(e) => setFormData({ ...formData, videoThumbnailUrl: e.target.value })}
                      placeholder="https://example.com/thumbnail.jpg"
                    />
                  ) : (
                    <>
                      <input
                        ref={thumbnailFileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailFileChange}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => thumbnailFileInputRef.current?.click()}
                        disabled={uploadingThumbnail}
                        className="w-full"
                      >
                        <Image className="h-4 w-4 mr-2" />
                        {uploadingThumbnail ? 'Uploading...' : 'Choose Thumbnail'}
                      </Button>
                      {formData.videoThumbnailUrl && (
                        <div className="text-sm text-muted-foreground truncate">
                          Current: {formData.videoThumbnailUrl}
                        </div>
                      )}
                    </>
                  )}

                  {formData.videoThumbnailUrl && (
                    <div className="mt-2 border rounded-lg p-2 bg-background">
                      <img 
                        src={formData.videoThumbnailUrl} 
                        alt="Thumbnail" 
                        className="w-full h-32 object-cover rounded"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-6">
              <Button
                type="submit"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending
                  ? "Saving..."
                  : isEdit
                  ? "Update Product"
                  : "Create Product"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/admin/projects")}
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
