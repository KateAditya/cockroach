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
import { SlidersHorizontal, X } from "lucide-react";

export default function Projects() {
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
    return [...new Set(projects.flatMap(p => p.techStack || []))];
  }, [projects]);

  const filteredAndSortedProjects = useMemo(() => {
    let filtered = projects.filter((project) => {
      const price = parseFloat(project.price);
      const discount = parseFloat(project.discount || 0);
      const finalPrice = price - (price * discount / 100);

      const categoryMatch = selectedCategories.length === 0 || 
        selectedCategories.includes(project.categoryId);
      
      const techMatch = selectedTech.length === 0 ||
        selectedTech.some(tech => project.techStack?.includes(tech));
      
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
  }, [projects, selectedCategories, selectedTech, priceRange, sortBy]);

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedTech([]);
    setPriceRange([0, 1000]);
    setSortBy("newest");
  };

  const hasActiveFilters = selectedCategories.length > 0 || selectedTech.length > 0 || 
    priceRange[0] !== 0 || priceRange[1] !== 1000;

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-2" data-testid="text-page-title">
              All Projects
            </h1>
            <p className="text-muted-foreground" data-testid="text-project-count">
              {filteredAndSortedProjects.length} {filteredAndSortedProjects.length === 1 ? 'project' : 'projects'} found
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden"
            data-testid="button-toggle-filters"
          >
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className={`
            ${showFilters ? 'block' : 'hidden'} md:block
            w-full md:w-64 flex-shrink-0 space-y-6
          `}>
            <div className="bg-card rounded-lg p-6 border space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-lg" data-testid="text-filters-title">Filters</h2>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    data-testid="button-clear-filters"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                )}
              </div>

              {/* Sort */}
              <div className="space-y-3">
                <Label data-testid="label-sort">Sort By</Label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger data-testid="select-sort">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Categories */}
              {categories.length > 0 && (
                <div className="space-y-3">
                  <Label data-testid="label-categories">Categories</Label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {categories.map((category) => (
                      <div key={category.id} className="flex items-center space-x-2">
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
                        />
                        <label
                          htmlFor={`category-${category.id}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {category.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tech Stack */}
              {allTechStacks.length > 0 && (
                <div className="space-y-3">
                  <Label data-testid="label-tech-stack">Tech Stack</Label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {allTechStacks.map((tech) => (
                      <div key={tech} className="flex items-center space-x-2">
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
                        />
                        <label
                          htmlFor={`tech-${tech}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {tech}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Range */}
              <div className="space-y-3">
                <Label data-testid="label-price-range">
                  Price Range: {formatCurrency(priceRange[0])} - {formatCurrency(priceRange[1])}
                </Label>
                <Slider
                  min={0}
                  max={1000}
                  step={10}
                  value={priceRange}
                  onValueChange={setPriceRange}
                  data-testid="slider-price-range"
                />
              </div>
            </div>
          </aside>

          {/* Projects Grid */}
          <div className="flex-1">
            {projectsLoading || categoriesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="space-y-4">
                    <Skeleton className="aspect-video w-full" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ))}
              </div>
            ) : filteredAndSortedProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAndSortedProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-muted-foreground text-lg mb-4" data-testid="text-no-projects">
                  No projects match your filters
                </p>
                {hasActiveFilters && (
                  <Button onClick={clearFilters} data-testid="button-clear-filters-empty">
                    Clear Filters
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
