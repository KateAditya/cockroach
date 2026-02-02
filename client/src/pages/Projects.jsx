import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import ProjectCard from "@/components/ProjectCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { formatCurrency } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { SlidersHorizontal, X, Star } from "lucide-react";

export default function Projects({ searchQuery = "" }) {
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedTech, setSelectedTech] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);

  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ["/api/categories"],
  });

  const allTechStacks = useMemo(() => {
    return [...new Set(projects.flatMap((p) => p.techStack || []))];
  }, [projects]);

  const filteredAndSortedProjects = useMemo(() => {
    let filtered = projects.filter((project) => {
      // Search query filter - search in title and description
      if (searchQuery && searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const title = (project.title || "").toLowerCase();
        const description = (project.description || "").toLowerCase();
        const categoryNames = (project.categories || [])
          .map(cat => {
            if (typeof cat === 'object' && cat.name) return cat.name.toLowerCase();
            return "";
          })
          .join(" ");

        const matchesSearch =
          title.includes(query) ||
          description.includes(query) ||
          categoryNames.includes(query);

        if (!matchesSearch) return false;
      }

      const price = parseFloat(project.price);
      const discount = parseFloat(project.discount || 0);
      const finalPrice = price - (price * discount / 100);

      const categoryMatch = selectedCategories.length === 0 ||
        project.categories?.some(cat => selectedCategories.includes(cat.id || cat));

      const techMatch = selectedTech.length === 0 ||
        selectedTech.some((tech) => project.techStack?.includes(tech));

      const priceMatch = finalPrice >= priceRange[0] && finalPrice <= priceRange[1];

      return categoryMatch && techMatch && priceMatch;
    });

    filtered.sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else if (sortBy === "price-low") {
        const priceA = parseFloat(a.price) - (parseFloat(a.price) * parseFloat(a.discount || 0) / 100);
        const priceB = parseFloat(b.price) - (parseFloat(b.price) * parseFloat(b.discount || 0) / 100);
        return priceA - priceB;
      } else if (sortBy === "price-high") {
        const priceA = parseFloat(a.price) - (parseFloat(a.price) * parseFloat(a.discount || 0) / 100);
        const priceB = parseFloat(b.price) - (parseFloat(b.price) * parseFloat(b.discount || 0) / 100);
        return priceB - priceA;
      }
      return 0;
    });

    return filtered;
  }, [projects, selectedCategories, selectedTech, priceRange, sortBy, searchQuery]);

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedTech([]);
    setPriceRange([0, 1000]);
    setSortBy("newest");
  };

  const hasActiveFilters = selectedCategories.length > 0 || selectedTech.length > 0 ||
    priceRange[0] !== 0 || priceRange[1] !== 1000;

  // Calculate max price for slider
  const maxPrice = useMemo(() => {
    if (projects.length === 0) return 1000;
    return Math.ceil(Math.max(...projects.map(p => {
      const price = parseFloat(p.price);
      const discount = parseFloat(p.discount || 0);
      return price - (price * discount / 100);
    })) / 100) * 100; // Round up to nearest 100
  }, [projects]);

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col md:flex-row gap-6 lg:gap-8">
          {/* Left Sidebar Filters - Always on Left Side */}
          <aside className={`
            ${showFilters ? 'block' : 'hidden'} md:block
            w-full md:w-64 lg:w-72 xl:w-80 flex-shrink-0
          `}>
            <div className="bg-zinc-900 rounded-lg p-4 sm:p-5 border border-zinc-800 shadow-lg space-y-4 lg:space-y-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <h2 className="text-lg font-bold text-white" data-testid="text-filters-title">
                  Filters
                </h2>
                <div className="flex items-center gap-2">
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      data-testid="button-clear-filters"
                      className="text-xs h-7 text-gray-400 hover:text-red-500"
                    >
                      <X className="h-3 w-3 mr-1" />
                      Clear
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFilters(false)}
                    className="md:hidden h-7"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Product Categories - Compact Grid Layout */}
              {categories.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-white" data-testid="label-categories">
                    Product Categories
                  </h3>
                  <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                    {categories.map((category) => (
                      <div key={category.id} className="flex items-center space-x-2 group">
                        <Checkbox
                          id={`category-${category.id}`}
                          checked={selectedCategories.includes(category.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedCategories([...selectedCategories, category.id]);
                            } else {
                              setSelectedCategories(selectedCategories.filter(id => id !== category.id));
                            }
                          }}
                          data-testid={`checkbox-category-${category.id}`}
                          className="border-zinc-700 h-4 w-4"
                        />
                        <label
                          htmlFor={`category-${category.id}`}
                          className="text-xs font-medium text-gray-300 cursor-pointer flex-1 hover:text-red-500 transition-colors leading-tight"
                        >
                          {category.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Filter by Price - Compact */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-white" data-testid="label-price-range">
                  Filter by Price
                </h3>
                <div className="px-1">
                  <Slider
                    min={0}
                    max={maxPrice}
                    step={10}
                    value={priceRange}
                    onValueChange={setPriceRange}
                    data-testid="slider-price-range"
                    className="mb-2"
                  />
                  <div className="flex justify-between text-xs font-medium text-gray-300">
                    <span>{formatCurrency(priceRange[0])}</span>
                    <span>-</span>
                    <span>{formatCurrency(priceRange[1])}</span>
                  </div>
                </div>
              </div>

              {/* Ratings Filter - Compact */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-white" data-testid="label-ratings">
                  Ratings
                </h3>
                <div className="space-y-1.5">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    // Calculate count of projects with this rating or higher
                    // This is a simplified version - in production, you'd fetch actual review data
                    const count = projects.length; // Placeholder count

                    return (
                      <div
                        key={rating}
                        className="flex items-center space-x-2 cursor-pointer group hover:bg-zinc-800 p-1.5 -mx-1.5 rounded transition-colors"
                        onClick={() => {
                          // Filter by rating functionality can be added here
                        }}
                      >
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3 w-3 ${star <= rating
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "fill-gray-300 text-gray-300"
                                }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-gray-400 group-hover:text-red-500 transition-colors">
                          & Up ({count})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tech Stack - Compact Grid Layout */}
              {allTechStacks.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-white" data-testid="label-tech-stack">
                    Tech Stack
                  </h3>
                  <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                    {allTechStacks.map((tech) => (
                      <div key={tech} className="flex items-center space-x-2 group">
                        <Checkbox
                          id={`tech-${tech}`}
                          checked={selectedTech.includes(tech)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedTech([...selectedTech, tech]);
                            } else {
                              setSelectedTech(selectedTech.filter(t => t !== tech));
                            }
                          }}
                          data-testid={`checkbox-tech-${tech}`}
                          className="border-zinc-700 h-4 w-4"
                        />
                        <label
                          htmlFor={`tech-${tech}`}
                          className="text-xs font-medium text-gray-300 cursor-pointer flex-1 hover:text-red-500 transition-colors leading-tight"
                        >
                          {tech}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Main Content Area - Projects on Right Side */}
          <div className="flex-1 min-w-0">
            {/* Header with Sort - Desktop/Tablet */}
            <div className="hidden md:flex items-center justify-between mb-6 pb-4 border-b border-zinc-800">
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-1" data-testid="text-page-title">
                  All Products
                </h1>
                <p className="text-sm text-gray-400" data-testid="text-project-count">
                  {filteredAndSortedProjects.length} {filteredAndSortedProjects.length === 1 ? 'product' : 'products'} found
                </p>
              </div>
              <div className="ml-4 flex-shrink-0">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[180px] border-zinc-700 bg-zinc-900 text-white" data-testid="select-sort">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Mobile Header */}
            <div className="md:hidden mb-6">
              <div className="flex items-center justify-between mb-4 gap-4">
                <div className="min-w-0 flex-1">
                  <h1 className="text-2xl font-bold text-white mb-1" data-testid="text-page-title-mobile">
                    All Products
                  </h1>
                  <p className="text-sm text-gray-400" data-testid="text-project-count-mobile">
                    {filteredAndSortedProjects.length} {filteredAndSortedProjects.length === 1 ? 'product' : 'products'} found
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  data-testid="button-toggle-filters"
                  size="sm"
                  className="border-gray-300 flex-shrink-0"
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Filters
                </Button>
              </div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full border-zinc-700 bg-zinc-900 text-white" data-testid="select-sort-mobile">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Projects Grid - Responsive 3 Columns */}
            {projectsLoading || categoriesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-zinc-900 rounded-lg overflow-hidden shadow-sm border border-zinc-800">
                    <Skeleton className="aspect-square w-full" />
                    <div className="p-4 sm:p-5 space-y-3">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-6 w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredAndSortedProjects.length > 0 ? (
              <>
                {searchQuery && searchQuery.trim() && (
                  <div className="mb-4 px-2">
                    <p className="text-sm text-muted-foreground">
                      Found {filteredAndSortedProjects.length} {filteredAndSortedProjects.length === 1 ? 'project' : 'projects'} for "<span className="font-semibold text-foreground">{searchQuery}</span>"
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {filteredAndSortedProjects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-20 bg-zinc-900 rounded-lg border border-zinc-800">
                <p className="text-gray-300 text-lg mb-4" data-testid="text-no-projects">
                  {searchQuery && searchQuery.trim()
                    ? `No projects found for "${searchQuery}"`
                    : "No projects match your filters"}
                </p>
                {(hasActiveFilters || (searchQuery && searchQuery.trim())) && (
                  <Button
                    onClick={clearFilters}
                    data-testid="button-clear-filters-empty"
                    variant="outline"
                    className="border-gray-300"
                  >
                    {searchQuery && searchQuery.trim() && hasActiveFilters
                      ? 'Clear Search & Filters'
                      : searchQuery && searchQuery.trim()
                        ? 'Clear Search'
                        : 'Clear Filters'}
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
