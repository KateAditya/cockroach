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
import { X, Plus, Upload, Link as LinkIcon, Image, Video, FileArchive } from "lucide-react";

export default function ProjectForm({ project, isEdit = false }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Refs for file inputs
  const imageFileInputRef = useRef(null);
  const zipFileInputRef = useRef(null);
  const videoFileInputRef = useRef(null);
  const thumbnailFileInputRef = useRef(null);

  // Upload mode states
  const [imageUploadMode, setImageUploadMode] = useState('link'); // 'link' or 'file'
  const [zipUploadMode, setZipUploadMode] = useState('link');
  const [videoUploadMode, setVideoUploadMode] = useState('link');
  const [thumbnailUploadMode, setThumbnailUploadMode] = useState('link');

  // Uploading states
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingZip, setUploadingZip] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

  const [formData, setFormData] = useState({
    title: project?.title || "",
    description: project?.description || "",
    price: project?.price || "",
    discount: project?.discount || "",
    images: Array.isArray(project?.images) ? project.images : (project?.imageUrl ? [project.imageUrl] : []),
    imageUrl: project?.imageUrl || "",
    zipUrl: project?.zipUrl || project?.fileUrl || "",
    demoUrl: project?.demoUrl || project?.demo_url || "",
    videoUrl: project?.videoUrl || "",
    videoThumbnailUrl: project?.videoThumbnailUrl || "",
    quantities: Array.isArray(project?.quantities) ? project.quantities : [],
    categoryIds: project?.categories?.map(c => c.id || c) || [],
    addons: Array.isArray(project?.addons) ? project.addons : []
  });

  const [newAddon, setNewAddon] = useState({ name: "", price: "", fileUrl: "", description: "" });
  const [newQuantity, setNewQuantity] = useState({ value: "", unit: "", sufficientFor: "", price: "" });
  const [editingQuantityIndex, setEditingQuantityIndex] = useState(null);
  const [newCategory, setNewCategory] = useState("");
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [editingAddonIndex, setEditingAddonIndex] = useState(null);
  const [tempImageUrl, setTempImageUrl] = useState(""); // Temporary input for adding image URLs

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: units = [] } = useQuery({
    queryKey: ["/api/units"],
  });

  // Flatten categories to include subcategories for easier lookup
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

    console.log('Starting file upload:', file.name, 'Type:', uploadType);
    setUploadingState(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/upload?uploadType=${uploadType}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const data = await response.json();
      console.log('Upload successful, received URL:', data.fileUrl);
      return data.fileUrl;
    } catch (error) {
      console.error('Upload error:', error);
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

  // Handle image upload
  const handleImageFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await handleFileUpload(file, 'images', setUploadingImage);
      if (url) {
        setFormData({ ...formData, imageUrl: url });
        toast({
          title: "Image Uploaded",
          description: "Image uploaded successfully"
        });
      }
    }
  };

  // Handle ZIP file upload
  const handleZipFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await handleFileUpload(file, 'files', setUploadingZip);
      if (url) {
        setFormData({ ...formData, zipUrl: url });
        toast({
          title: "File Uploaded",
          description: "ZIP file uploaded successfully"
        });
      }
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

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (newCategory.trim()) {
      createCategoryMutation.mutate({ name: newCategory.trim() });
    }
  };

  const handleAddAddon = () => {
    if (!newAddon.name.trim() || !newAddon.fileUrl.trim() || !newAddon.price.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in all addon fields (name, Google Drive link, and price)",
        variant: "destructive",
      });
      return;
    }

    const price = parseFloat(newAddon.price);
    if (isNaN(price) || price < 0) {
      toast({
        title: "Invalid Price",
        description: "Price must be a valid positive number",
        variant: "destructive",
      });
      return;
    }

    if (editingAddonIndex !== null) {
      // Update existing addon
      const updatedAddons = [...formData.addons];
      updatedAddons[editingAddonIndex] = {
        name: newAddon.name.trim(),
        fileUrl: newAddon.fileUrl.trim(),
        price: price,
        description: newAddon.description.trim() || "",
      };
      setFormData({ ...formData, addons: updatedAddons });
      setEditingAddonIndex(null);
    } else {
      // Add new addon
      setFormData({
        ...formData,
        addons: [
          ...formData.addons,
          {
            name: newAddon.name.trim(),
            fileUrl: newAddon.fileUrl.trim(),
            price: price,
            description: newAddon.description.trim() || "",
          },
        ],
      });
    }

    setNewAddon({ name: "", price: "", fileUrl: "", description: "" });
    toast({
      title: editingAddonIndex !== null ? "Addon Updated" : "Addon Added",
      description: `${newAddon.name.trim()} has been ${editingAddonIndex !== null ? "updated" : "added"}`,
    });
  };

  const handleEditAddon = (index) => {
    const addon = formData.addons[index];
    setNewAddon({
      name: addon.name,
      fileUrl: addon.fileUrl,
      price: addon.price.toString(),
      description: addon.description || "",
    });
    setEditingAddonIndex(index);
  };

  const handleRemoveAddon = (index) => {
    const updatedAddons = formData.addons.filter((_, i) => i !== index);
    setFormData({ ...formData, addons: updatedAddons });
    toast({
      title: "Addon Removed",
      description: "Addon has been removed",
    });
  };

  const handleCancelEditAddon = () => {
    setNewAddon({ name: "", price: "", fileUrl: "", description: "" });
    setEditingAddonIndex(null);
  };


  const handleSubmit = (e) => {
    e.preventDefault();

    // Allow price to be 0 (free) or a valid number
    const priceValue = formData.price === "" || formData.price === null || formData.price === undefined ? null : parseFloat(formData.price);

    if (!formData.title || !formData.description || (priceValue === null || isNaN(priceValue)) || !formData.imageUrl || formData.categoryIds.length === 0) {
      toast({
        title: "Validation Error",
        description: "Fill all required fields and provide at least one category.",
        variant: "destructive",
      });
      return;
    }

    // Validate quantities
    if (!formData.quantities || formData.quantities.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please add at least one quantity option.",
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
        title: "Invalid JSON in custom fields",
        description: "Please correct the JSON.",
        variant: "destructive",
      });
      return;
    }

    // Additional validation example (price cannot be negative, etc.)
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
      imageUrl: formData.imageUrl,
      images: formData.images || [],
      zipUrl: formData.zipUrl || "",
      demoUrl: formData.demoUrl || null,
      videoUrl: formData.videoUrl || null,
      videoThumbnailUrl: formData.videoThumbnailUrl || null,
      quantities: formData.quantities || [],
      addons: formData.addons || [],
      price: parseFloat(formData.price).toFixed(2),
      discount: formData.discount ? parseFloat(formData.discount).toFixed(2) : "0",
      categoryIds: formData.categoryIds,
      customFields,
    };
    saveMutation.mutate(data);
  };

  useEffect(() => {
    if (project && isEdit) {
      const projectImages = Array.isArray(project.images) && project.images.length > 0
        ? project.images
        : (project.imageUrl ? [project.imageUrl] : []);

      console.log('Loading project images:', projectImages);

      setFormData({
        title: project.title || "",
        description: project.description || "",
        price: project.price?.toString() || "",
        discount: project.discount?.toString() || "",
        images: projectImages,
        imageUrl: projectImages[0] || project.imageUrl || "",
        zipUrl: project.zipUrl || project.fileUrl || "",
        demoUrl: project.demoUrl || project.demo_url || "",
        videoUrl: project.videoUrl || "",
        videoThumbnailUrl: project.videoThumbnailUrl || "",
        quantities: Array.isArray(project.quantities) ? project.quantities : [],
        categoryIds: project.categories?.map(c => c.id || c) || [],
        addons: Array.isArray(project.addons) ? project.addons : [],
        customFields: project.customFields ? (typeof project.customFields === "string" ? project.customFields : JSON.stringify(project.customFields, null, 2)) : ""
      });
    }
  }, [project, isEdit]);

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

            {/* Multiple Image Upload with Order Management */}
            <div className="space-y-4 border rounded-lg p-4 bg-muted/20">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  Product Images <span className="text-destructive">*</span>
                </Label>
                <span className="text-sm text-muted-foreground">
                  {formData.images?.length || 0} image(s)
                </span>
              </div>

              <p className="text-sm text-muted-foreground">
                Upload multiple product images. First image will be the primary display image. Drag to reorder.
              </p>

              {/* Upload Mode Selector */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={imageUploadMode === 'link' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setImageUploadMode('link')}
                  className="flex items-center gap-2"
                >
                  <LinkIcon className="h-4 w-4" />
                  Add Link
                </Button>
                <Button
                  type="button"
                  variant={imageUploadMode === 'file' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setImageUploadMode('file')}
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Upload File
                </Button>
              </div>

              {/* Add Image Input */}
              {imageUploadMode === 'link' ? (
                <div className="flex gap-2">
                  <Input
                    type="url"
                    placeholder="https://... Paste image URL"
                    value={tempImageUrl}
                    onChange={(e) => setTempImageUrl(e.target.value)}
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      if (tempImageUrl && tempImageUrl.trim()) {
                        const newImages = [...(formData.images || []), tempImageUrl.trim()];
                        setFormData({
                          ...formData,
                          images: newImages,
                          imageUrl: newImages[0] // Keep first image as primary
                        });
                        setTempImageUrl(''); // Clear the input
                        toast({ title: "Image Added" });
                      }
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    ref={imageFileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      if (files.length === 0) return;

                      console.log(`Uploading ${files.length} files...`);
                      setUploadingImage(true);
                      try {
                        const uploadPromises = files.map(file => handleFileUpload(file, 'images', () => { }));
                        const urls = await Promise.all(uploadPromises);
                        const validUrls = urls.filter(url => url);

                        console.log('Upload complete. Valid URLs:', validUrls);

                        if (validUrls.length > 0) {
                          const newImages = [...(formData.images || []), ...validUrls];
                          console.log('Updated images array:', newImages);
                          setFormData({
                            ...formData,
                            images: newImages,
                            imageUrl: newImages[0]
                          });
                          toast({
                            title: "Images Uploaded",
                            description: `${validUrls.length} image(s) uploaded successfully`
                          });
                        }
                      } catch (error) {
                        console.error('Multi-upload error:', error);
                        toast({
                          title: "Upload Failed",
                          description: error.message,
                          variant: "destructive"
                        });
                      } finally {
                        setUploadingImage(false);
                        e.target.value = '';
                      }
                    }}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => imageFileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="w-full flex items-center justify-center gap-2"
                  >
                    <Image className="h-4 w-4" />
                    {uploadingImage ? 'Uploading...' : 'Choose Image Files'}
                  </Button>
                </div>
              )}

              {/* Image Gallery with Reordering */}
              {formData.images && formData.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                  {formData.images.map((img, index) => {
                    console.log(`Image ${index}:`, img); // Debug log
                    return (
                      <div
                        key={`${img}-${index}`}
                        className="relative group border-2 rounded-lg p-2 bg-background hover:border-primary transition-all"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/html', index.toString());
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const dragIndex = parseInt(e.dataTransfer.getData('text/html'));
                          const dropIndex = index;

                          if (dragIndex !== dropIndex) {
                            const newImages = [...formData.images];
                            const [removed] = newImages.splice(dragIndex, 1);
                            newImages.splice(dropIndex, 0, removed);
                            setFormData({
                              ...formData,
                              images: newImages,
                              imageUrl: newImages[0]
                            });
                            toast({ title: "Order Updated" });
                          }
                        }}
                      >
                        {index === 0 && (
                          <div className="absolute top-1 left-1 z-10 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                            Primary
                          </div>
                        )}
                        <div className="absolute top-1 right-1 z-10 bg-background/80 backdrop-blur-sm text-xs px-2 py-1 rounded border">
                          {index + 1}
                        </div>

                        {/* Image Container */}
                        <div className="relative w-full h-32">
                          <img
                            src={img}
                            alt={`Product ${index + 1}`}
                            className="w-full h-full object-cover rounded cursor-move"
                            onLoad={(e) => {
                              console.log(`Image ${index} loaded successfully:`, img);
                            }}
                            onError={(e) => {
                              console.error(`Image ${index} failed to load:`, img);
                              e.target.onerror = null; // Prevent infinite loop
                              e.target.style.display = 'none';
                              const errorDiv = e.target.parentElement.querySelector('.error-message');
                              if (errorDiv) {
                                errorDiv.style.display = 'flex';
                              }
                            }}
                          />
                          <div
                            className="error-message hidden absolute inset-0 bg-red-100 dark:bg-red-900/20 rounded items-center justify-center flex-col text-xs text-red-600 dark:text-red-400 p-2"
                          >
                            <p className="font-semibold">Failed to load</p>
                            <p className="truncate w-full text-center">{img.substring(0, 40)}...</p>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="mt-2"
                              onClick={() => {
                                const newImages = formData.images.filter((_, i) => i !== index);
                                setFormData({
                                  ...formData,
                                  images: newImages,
                                  imageUrl: newImages[0] || ''
                                });
                                toast({ title: "Image Removed" });
                              }}
                            >
                              Remove
                            </Button>
                          </div>
                        </div>

                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center gap-2 pointer-events-none">
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            className="pointer-events-auto"
                            onClick={() => {
                              const newImages = formData.images.filter((_, i) => i !== index);
                              setFormData({
                                ...formData,
                                images: newImages,
                                imageUrl: newImages[0] || ''
                              });
                              toast({ title: "Image Removed" });
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="text-xs text-center mt-1 text-muted-foreground truncate" title={img}>
                          Drag to reorder
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}

              {(!formData.images || formData.images.length === 0) && (
                <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground">
                  <Image className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No images uploaded yet</p>
                  <p className="text-xs mt-1">Upload at least one product image</p>
                </div>
              )}
            </div>



            <div className="space-y-2">
              <Label htmlFor="demoUrl" data-testid="label-demo-url">
                Demo Video URL (YouTube Link) <span className="text-muted-foreground text-xs">(Optional)</span>
              </Label>
              <Input
                id="demoUrl"
                type="url"
                value={formData.demoUrl}
                onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                data-testid="input-demo-url"
              />
              <p className="text-xs text-muted-foreground">
                Provide a YouTube link for the demo video. This will be embedded in the project details page.
              </p>
            </div>

            {/* Video Upload with Thumbnail */}
            <div className="space-y-4 border rounded-lg p-4 bg-muted/20">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  Custom Video with Thumbnail <span className="text-muted-foreground text-xs">(Optional)</span>
                </Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Upload your own video with a custom thumbnail. The video will only play when users click on the thumbnail, ensuring fast page loading.
              </p>

              {/* Video Upload */}
              <div className="space-y-2">
                <Label htmlFor="videoUrl">
                  Video File/Link
                </Label>

                {/* Upload Mode Selector */}
                <div className="flex gap-2 mb-2">
                  <Button
                    type="button"
                    variant={videoUploadMode === 'link' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setVideoUploadMode('link')}
                    className="flex items-center gap-2"
                  >
                    <LinkIcon className="h-4 w-4" />
                    Link
                  </Button>
                  <Button
                    type="button"
                    variant={videoUploadMode === 'file' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setVideoUploadMode('file')}
                    className="flex items-center gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload File
                  </Button>
                </div>

                {videoUploadMode === 'link' ? (
                  <Input
                    id="videoUrl"
                    type="url"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    placeholder="https://example.com/video.mp4 or Google Drive link"
                  />
                ) : (
                  <div className="space-y-2">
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
                      className="w-full flex items-center justify-center gap-2"
                    >
                      <Video className="h-4 w-4" />
                      {uploadingVideo ? 'Uploading...' : 'Choose Video File'}
                    </Button>
                    {formData.videoUrl && (
                      <div className="text-sm text-muted-foreground truncate">
                        Current: {formData.videoUrl}
                      </div>
                    )}
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  {videoUploadMode === 'link'
                    ? 'Paste a direct video URL or Google Drive link'
                    : 'Upload a video file (MP4, WebM, OGG - max 100MB)'}
                </p>
              </div>

              {/* Thumbnail Upload - Only show if video is provided */}
              {formData.videoUrl && (
                <div className="space-y-2 pt-2 border-t">
                  <Label htmlFor="videoThumbnailUrl">
                    Video Thumbnail <span className="text-destructive">*</span>
                  </Label>

                  {/* Upload Mode Selector */}
                  <div className="flex gap-2 mb-2">
                    <Button
                      type="button"
                      variant={thumbnailUploadMode === 'link' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setThumbnailUploadMode('link')}
                      className="flex items-center gap-2"
                    >
                      <LinkIcon className="h-4 w-4" />
                      Link
                    </Button>
                    <Button
                      type="button"
                      variant={thumbnailUploadMode === 'file' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setThumbnailUploadMode('file')}
                      className="flex items-center gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      Upload File
                    </Button>
                  </div>

                  {thumbnailUploadMode === 'link' ? (
                    <Input
                      id="videoThumbnailUrl"
                      type="url"
                      value={formData.videoThumbnailUrl}
                      onChange={(e) => setFormData({ ...formData, videoThumbnailUrl: e.target.value })}
                      placeholder="https://example.com/thumbnail.jpg"
                    />
                  ) : (
                    <div className="space-y-2">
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
                        className="w-full flex items-center justify-center gap-2"
                      >
                        <Image className="h-4 w-4" />
                        {uploadingThumbnail ? 'Uploading...' : 'Choose Thumbnail Image'}
                      </Button>
                      {formData.videoThumbnailUrl && (
                        <div className="text-sm text-muted-foreground truncate">
                          Current: {formData.videoThumbnailUrl}
                        </div>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground">
                    Upload a thumbnail image that will be displayed before the video plays
                  </p>

                  {/* Thumbnail Preview */}
                  {formData.videoThumbnailUrl && (
                    <div className="mt-2 border rounded-lg p-2 bg-background">
                      <img
                        src={formData.videoThumbnailUrl}
                        alt="Thumbnail Preview"
                        className="w-full h-32 object-cover rounded"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Product Quantities Section */}
            <div className="space-y-4 border rounded-lg p-4 bg-muted/20">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  Product Quantities & Sizes
                </Label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {formData.quantities?.length || 0} size option(s)
                  </span>
                  {formData.quantities && formData.quantities.length > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const minPrice = Math.min(...formData.quantities.map(q => parseFloat(q.price) || 0));
                        setFormData({ ...formData, price: minPrice.toString() });
                        toast({
                          title: "Price Synced",
                          description: `Base price set to lowest quantity price: ₹${minPrice}`
                        });
                      }}
                    >
                      Sync Base Price
                    </Button>
                  )}
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                Add different quantity options (10ml, 20ml, etc.) with their prices and coverage information. The base price will be used if no quantities are defined.
              </p>

              {/* Existing Quantities List */}
              {formData.quantities && formData.quantities.length > 0 && (
                <div className="space-y-2 border rounded-lg p-4 bg-muted/30">
                  {formData.quantities.map((quantity, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-background rounded-lg border"
                    >
                      <div className="flex-1">
                        <div className="font-medium">{quantity.value}{quantity.unit}</div>
                        {quantity.sufficientFor && (
                          <div className="text-sm text-muted-foreground mt-1">
                            Sufficient for: {quantity.sufficientFor}
                          </div>
                        )}
                        <div className="text-sm font-semibold text-primary mt-1">
                          ₹{quantity.price}
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setNewQuantity(quantity);
                            setEditingQuantityIndex(index);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            const updated = formData.quantities.filter((_, i) => i !== index);
                            setFormData({ ...formData, quantities: updated });
                            toast({ title: "Quantity Removed" });
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

              )}


              {/* Previously Used Quantities Suggestions */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Quick Add from Common Sizes</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: "30", unit: "g", sufficientFor: "1 BHK Flat", price: "499" },
                    { value: "50", unit: "g", sufficientFor: "2 BHK Flat", price: "799" },
                    { value: "80", unit: "g", sufficientFor: "3 BHK Flat", price: "1199" },
                    { value: "150", unit: "g", sufficientFor: "Villa / Bungalow", price: "1999" },
                    { value: "1", unit: "kg", sufficientFor: "Commercial Space", price: "4999" }
                  ].map((preset, idx) => (
                    <Badge
                      key={idx}
                      variant="outline"
                      className="cursor-pointer hover:bg-primary/10 hover:border-primary transition-colors py-1.5 px-3 border-dashed"
                      onClick={() => setNewQuantity({
                        value: preset.value,
                        unit: preset.unit,
                        sufficientFor: preset.sufficientFor,
                        price: preset.price
                      })}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      {preset.value} {preset.unit}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Add/Edit Quantity Form */}
              <div className="border rounded-lg p-4 space-y-4 bg-background">
                <h4 className="font-semibold">
                  {editingQuantityIndex !== null ? "Edit Quantity" : "Add New Quantity"}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Value <span className="text-destructive">*</span></Label>
                    <Input
                      type="number"
                      value={newQuantity.value}
                      onChange={(e) => setNewQuantity({ ...newQuantity, value: e.target.value })}
                      placeholder="10"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Unit <span className="text-destructive">*</span></Label>
                    <Select
                      value={newQuantity.unit}
                      onValueChange={(value) => setNewQuantity({ ...newQuantity, unit: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        {units.map((unit) => (
                          <SelectItem key={unit.id} value={unit.name}>
                            {unit.displayName} ({unit.name})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Sufficient For</Label>
                    <Input
                      value={newQuantity.sufficientFor}
                      onChange={(e) => setNewQuantity({ ...newQuantity, sufficientFor: e.target.value })}
                      placeholder="1 BHK, 2 BHK, etc."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Price (₹) <span className="text-destructive">*</span></Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={newQuantity.price}
                      onChange={(e) => setNewQuantity({ ...newQuantity, price: e.target.value })}
                      placeholder="99.99"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={() => {
                      if (!newQuantity.value || !newQuantity.unit || !newQuantity.price) {
                        toast({
                          title: "Missing Information",
                          description: "Please fill value, unit, and price",
                          variant: "destructive"
                        });
                        return;
                      }

                      if (editingQuantityIndex !== null) {
                        const updated = [...formData.quantities];
                        updated[editingQuantityIndex] = newQuantity;
                        setFormData({ ...formData, quantities: updated });
                        setEditingQuantityIndex(null);

                        // Auto-sync base price to lowest quantity price
                        const minPrice = Math.min(...updated.map(q => parseFloat(q.price) || 0));
                        if (minPrice > 0) {
                          setFormData(prev => ({ ...prev, price: minPrice.toString() }));
                        }
                      } else {
                        const newQuantities = [...formData.quantities, newQuantity];
                        setFormData({
                          ...formData,
                          quantities: newQuantities
                        });

                        // Auto-sync base price to lowest quantity price
                        const minPrice = Math.min(...newQuantities.map(q => parseFloat(q.price) || 0));
                        if (minPrice > 0 && newQuantities.length === 1) {
                          // Only auto-set on first quantity
                          setFormData(prev => ({ ...prev, price: minPrice.toString() }));
                          toast({
                            title: "Quantity Added",
                            description: "Base price automatically set to this quantity's price"
                          });
                        } else {
                          toast({ title: "Quantity Added" });
                        }
                      }
                      setNewQuantity({ value: "", unit: "", sufficientFor: "", price: "" });
                      if (editingQuantityIndex !== null) {
                        toast({ title: "Quantity Updated" });
                      }
                    }}
                    className="w-full md:w-auto"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {editingQuantityIndex !== null ? "Update Quantity" : "Add Quantity"}
                  </Button>
                  {editingQuantityIndex !== null && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setNewQuantity({ value: "", unit: "", sufficientFor: "", price: "" });
                        setEditingQuantityIndex(null);
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <Label htmlFor="categories" data-testid="label-category">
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
                      <SelectTrigger className="w-full" data-testid="select-category">
                        <SelectValue placeholder="Add category" />
                      </SelectTrigger>
                      <SelectContent>
                        {allCategoriesFlat?.map((category) => (
                          <SelectItem
                            key={category.id}
                            value={category.id}
                            disabled={formData.categoryIds.includes(category.id)}
                          >
                            {category.parentId ? `  ${category.name}` : category.name}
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price" data-testid="label-price">
                  Base Price (INR) <span className="text-destructive">*</span>
                </Label>
                <div className="flex gap-2">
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
                    disabled={formData.price === "0" || formData.price === 0}
                    className={formData.price === "0" || formData.price === 0 ? "opacity-50" : ""}
                  />
                  {(formData.price === "0" || formData.price === 0) ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        // Calculate from quantities if available
                        const minPrice = formData.quantities && formData.quantities.length > 0
                          ? Math.min(...formData.quantities.map(q => parseFloat(q.price) || 0))
                          : 99;
                        setFormData({ ...formData, price: minPrice.toString() });
                        toast({ title: "Price set to paid", description: `Base price set to ₹${minPrice}` });
                      }}
                      className="whitespace-nowrap"
                    >
                      Set Paid
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => {
                        setFormData({ ...formData, price: "0", discount: "0" });
                        toast({ title: "Price set to free" });
                      }}
                      className="whitespace-nowrap"
                      data-testid="button-free-price"
                    >
                      Set Free
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {formData.quantities && formData.quantities.length > 0
                    ? "Note: Quantity prices override this base price"
                    : "Click 'Set Free' for free products or enter a price"}
                </p>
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
                  disabled={formData.price === "0" || formData.price === 0}
                  className={formData.price === "0" || formData.price === 0 ? "opacity-50" : ""}
                />
              </div>
            </div>

            {/* Price Preview */}
            {formData.price && (
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Price Preview:</p>
                <div className="flex items-center gap-3">
                  {parseFloat(formData.price) === 0 ? (
                    <span className="text-2xl font-bold text-green-600" data-testid="text-preview-free">
                      FREE
                    </span>
                  ) : (
                    <>
                      {formData.discount > 0 && (
                        <span className="text-lg text-muted-foreground line-through" data-testid="text-preview-original">
                          {formatCurrency(parseFloat(formData.price))}
                        </span>
                      )}
                      <span className="text-2xl font-bold text-primary" data-testid="text-preview-final">
                        {formatCurrency(parseFloat(formData.price) - (parseFloat(formData.price) * (parseFloat(formData.discount || 0) / 100)))}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Add-ons Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  Add-ons (Reports, PPT, etc.)
                </Label>
                <span className="text-sm text-muted-foreground">
                  {formData.addons?.length || 0} addon(s) added
                </span>
              </div>

              <p className="text-sm text-muted-foreground">
                Add optional add-ons like project reports, PPT presentations, documentation, etc. that customers can purchase along with the project.
              </p>

              {/* Existing Add-ons List */}
              {formData.addons && formData.addons.length > 0 && (
                <div className="space-y-2 border rounded-lg p-4 bg-muted/30">
                  {formData.addons.map((addon, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-background rounded-lg border"
                    >
                      <div className="flex-1">
                        <div className="font-medium">{addon.name}</div>
                        {addon.description && (
                          <div className="text-sm text-muted-foreground mt-1">
                            {addon.description}
                          </div>
                        )}
                        <div className="text-sm text-muted-foreground mt-1">
                          {formatCurrency(addon.price)}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1 truncate max-w-md">
                          {addon.fileUrl}
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditAddon(index)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRemoveAddon(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add/Edit Addon Form */}
              <div className="border rounded-lg p-4 space-y-4 bg-muted/20">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold">
                    {editingAddonIndex !== null ? "Edit Addon" : "Add New Addon"}
                  </h4>
                  {editingAddonIndex !== null && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleCancelEditAddon}
                    >
                      Cancel
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="addon-name">
                      Addon Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="addon-name"
                      value={newAddon.name}
                      onChange={(e) => setNewAddon({ ...newAddon, name: e.target.value })}
                      placeholder="e.g., Project Report, PPT Presentation"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="addon-price">
                      Price (INR) <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="addon-price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={newAddon.price}
                      onChange={(e) => setNewAddon({ ...newAddon, price: e.target.value })}
                      placeholder="99.99"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="addon-url">
                      Google Drive Link <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="addon-url"
                      type="url"
                      value={newAddon.fileUrl}
                      onChange={(e) => setNewAddon({ ...newAddon, fileUrl: e.target.value })}
                      placeholder="https://drive.google.com/..."
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="addon-description">
                    Description (Optional)
                  </Label>
                  <Textarea
                    id="addon-description"
                    value={newAddon.description}
                    onChange={(e) => setNewAddon({ ...newAddon, description: e.target.value })}
                    placeholder="Brief description of what this addon includes..."
                    rows={2}
                  />
                </div>

                <Button
                  type="button"
                  onClick={handleAddAddon}
                  className="w-full md:w-auto"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {editingAddonIndex !== null ? "Update Addon" : "Add Addon"}
                </Button>
              </div>
            </div>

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
    </div >
  );
}
