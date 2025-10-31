import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProjectCard from "@/components/ProjectCard";
import CategoryCard from "@/components/CategoryCard";
import { ArrowRight, Check, Shield, Download, Clock, DollarSign } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ["/api/categories"],
  });

  const featuredProjects = projects.slice(0, 3);

  const getCategoryProjectCount = (categoryId) => {
    return projects.filter(p => p.categoryId === categoryId).length;
  };

  const allTechStacks = [...new Set(projects.flatMap(p => p.techStack || []))];
  const popularTech = allTechStacks.slice(0, 10);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-background py-24 md:py-32 lg:py-40">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <Badge variant="secondary" className="mb-4" data-testid="badge-hero-trust">
              500+ Projects • 2,000+ Happy Developers
            </Badge>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight" data-testid="text-hero-title">
              Discover Premium{" "}
              <span className="text-primary">Software Projects</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-hero-subtitle">
              High-quality, production-ready code. Save hundreds of development hours with our curated collection of software projects.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/projects">
                <Button size="lg" className="w-full sm:w-auto" data-testid="button-browse-projects">
                  Browse Projects
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/categories">
                <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-browse-categories">
                  Explore Categories
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-featured-title">
              Featured Projects
            </h2>
            <p className="text-muted-foreground text-lg" data-testid="text-featured-subtitle">
              Hand-picked premium projects to accelerate your development
            </p>
          </div>

          {projectsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-video w-full" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ) : featuredProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground" data-testid="text-no-projects">
                No projects available yet. Check back soon!
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Browse by Category */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-categories-title">
              Browse by Category
            </h2>
            <p className="text-muted-foreground text-lg" data-testid="text-categories-subtitle">
              Find exactly what you need from our organized collection
            </p>
          </div>

          {categoriesLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-48 w-full" />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  projectCount={getCategoryProjectCount(category.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground" data-testid="text-no-categories">
                Categories will appear here once projects are added.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Why ProjectMart */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-why-title">
              Why Choose ProjectMart?
            </h2>
            <p className="text-muted-foreground text-lg" data-testid="text-why-subtitle">
              Built for developers, by developers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 max-w-5xl mx-auto">
            <div className="flex gap-4" data-testid="feature-secure">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Secure Downloads</h3>
                <p className="text-muted-foreground">
                  One-time secure download links ensure your purchase is protected and delivered safely.
                </p>
              </div>
            </div>

            <div className="flex gap-4" data-testid="feature-instant">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Instant Access</h3>
                <p className="text-muted-foreground">
                  Get immediate access to your purchased projects. No waiting, no hassle.
                </p>
              </div>
            </div>

            <div className="flex gap-4" data-testid="feature-verified">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <Check className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Verified Projects</h3>
                <p className="text-muted-foreground">
                  All projects are carefully reviewed to ensure quality and functionality.
                </p>
              </div>
            </div>

            <div className="flex gap-4" data-testid="feature-money-back">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Money-back Guarantee</h3>
                <p className="text-muted-foreground">
                  Not satisfied? Get a full refund within 7 days, no questions asked.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Tech Stacks */}
      {popularTech.length > 0 && (
        <section className="py-16 md:py-24 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-tech-title">
                Popular Technologies
              </h2>
              <p className="text-muted-foreground text-lg" data-testid="text-tech-subtitle">
                Projects built with the latest and greatest
              </p>
            </div>

            <div className="flex flex-wrap gap-3 justify-center">
              {popularTech.map((tech, index) => (
                <Badge key={index} variant="secondary" className="text-sm px-4 py-2" data-testid={`badge-tech-${index}`}>
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 md:px-8 text-center">
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-8 md:p-12 space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold" data-testid="text-cta-title">
              Ready to Accelerate Your Development?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-cta-subtitle">
              Browse our collection of premium software projects and start building amazing things today.
            </p>
            <Link href="/projects">
              <Button size="lg" data-testid="button-cta-browse">
                Browse All Projects
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
