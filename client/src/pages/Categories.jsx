import { useQuery } from "@tanstack/react-query";
import CategoryCard from "@/components/CategoryCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function Categories() {
  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const getCategoryProjectCount = (categoryId) => {
    return projects.filter(p => 
      p.categories?.some(cat => (cat.id || cat) === categoryId)
    ).length;
  };

  const isLoading = categoriesLoading || projectsLoading;

  return (
    <div className="min-h-screen bg-background py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-page-title">
            Browse Categories
          </h1>
          <p className="text-lg text-muted-foreground" data-testid="text-page-subtitle">
            Explore our organized collection of software projects
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <Skeleton key={i} className="h-48 w-full" />
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                projectCount={getCategoryProjectCount(category.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg" data-testid="text-no-categories">
              No categories available yet. Check back soon!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
