import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProjectCard from "@/components/ProjectCard";
import CategoryCard from "@/components/CategoryCard";
import { ArrowRight, Check, Shield, Download, Clock, DollarSign } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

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
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative bg-gradient-to-br from-red-900/20 via-black to-black py-24 md:py-32 lg:py-40 overflow-hidden"
      >
        <div className="absolute inset-0 bg-grid-red-900/[0.02] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <div className="relative max-w-7xl mx-auto px-4 md:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Badge variant="secondary" className="mb-4 px-4 py-1 text-sm font-medium bg-red-900/50 text-red-200 border-red-900">
                500+ Projects • 2,000+ Happy Developers
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-red-300"
              data-testid="text-hero-title"
            >
              Discover Premium{" "}
              <span>Software Projects</span>
            </motion.h1>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto"
              data-testid="text-hero-subtitle"
            >
              High-quality, production-ready code. Save hundreds of development hours with our curated collection of software projects.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <Link href="/projects">
                <Button size="lg" className="w-full sm:w-auto group bg-red-600 hover:bg-red-700 text-white">
                  Browse Projects
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/categories">
                <Button size="lg" variant="outline" className="w-full sm:w-auto group border-red-600 text-red-400 hover:bg-red-900/30">
                  Explore Categories
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Featured Projects */}
      <section className="py-16 md:py-24 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white" data-testid="text-featured-title">
              Featured Projects
            </h2>
            <p className="text-gray-400 text-lg" data-testid="text-featured-subtitle">
              Hand-picked premium projects to accelerate your development
            </p>
          </div>

          {projectsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-video w-full bg-gray-800" />
                  <Skeleton className="h-6 w-3/4 bg-gray-800" />
                  <Skeleton className="h-4 w-full bg-gray-800" />
                  <Skeleton className="h-10 w-full bg-gray-800" />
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
              <p className="text-gray-400" data-testid="text-no-projects">
                No projects available yet. Check back soon!
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Browse by Category */}
      <section className="py-16 md:py-24 bg-black">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white" data-testid="text-categories-title">
              Browse by Category
            </h2>
            <p className="text-gray-400 text-lg" data-testid="text-categories-subtitle">
              Find exactly what you need from our organized collection
            </p>
          </div>

          {categoriesLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-48 w-full bg-gray-800" />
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
              <p className="text-gray-400" data-testid="text-no-categories">
                Categories will appear here once projects are added.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Why ProjectMart */}
      <section className="py-16 md:py-24 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white" data-testid="text-why-title">
              Why Choose ProjectMart?
            </h2>
            <p className="text-gray-400 text-lg" data-testid="text-why-subtitle">
              Built for developers, by developers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 max-w-5xl mx-auto">
            <div className="flex gap-4" data-testid="feature-secure">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-red-900/20">
                  <Shield className="h-6 w-6 text-red-500" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-white">Secure Downloads</h3>
                <p className="text-gray-400">
                  One-time secure download links ensure your purchase is protected and delivered safely.
                </p>
              </div>
            </div>

            <div className="flex gap-4" data-testid="feature-instant">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-red-900/20">
                  <Clock className="h-6 w-6 text-red-500" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-white">Instant Access</h3>
                <p className="text-gray-400">
                  Get immediate access to your purchased projects. No waiting, no hassle.
                </p>
              </div>
            </div>

            <div className="flex gap-4" data-testid="feature-verified">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-red-900/20">
                  <Check className="h-6 w-6 text-red-500" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-white">Verified Projects</h3>
                <p className="text-gray-400">
                  All projects are carefully reviewed to ensure quality and functionality.
                </p>
              </div>
            </div>

            <div className="flex gap-4" data-testid="feature-money-back">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-red-900/20">
                  <DollarSign className="h-6 w-6 text-red-500" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-white">Money-back Guarantee</h3>
                <p className="text-gray-400">
                  Not satisfied? Get a full refund within 7 days, no questions asked.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 md:py-24 bg-black">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white" data-testid="text-how-title">
              How It Works
            </h2>
            <p className="text-gray-400 text-lg" data-testid="text-how-subtitle">
              Simple steps to get started with ProjectMart
            </p>
          </div>

          <div className="space-y-16 md:space-y-24">
            {/* Step 1: Text left, Image right */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col md:flex-row items-center gap-8 md:gap-12"
            >
              <div className="md:w-1/2 text-center md:text-left">
                <h3 className="text-2xl md:text-3xl font-bold mb-4 text-red-500">Step 1: Browse & Select</h3>
                <p className="text-gray-300 mb-4">
                  Explore our extensive collection of premium software projects. Use categories and search to find the perfect match for your needs.
                </p>
                <ul className="text-gray-400 list-disc list-inside space-y-2">
                  <li>Filter by technology stack</li>
                  <li>View detailed previews</li>
                  <li>Read verified reviews</li>
                </ul>
              </div>
              <div className="md:w-1/2">
                <img
                  src="https://via.placeholder.com/600x400?text=Browse+Projects"
                  alt="Browsing projects"
                  className="rounded-xl shadow-2xl border border-red-900/50"
                />
              </div>
            </motion.div>

            {/* Step 2: Image left, Text right */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex flex-col md:flex-row-reverse items-center gap-8 md:gap-12"
            >
              <div className="md:w-1/2 text-center md:text-left">
                <h3 className="text-2xl md:text-3xl font-bold mb-4 text-red-500">Step 2: Purchase Securely</h3>
                <p className="text-gray-300 mb-4">
                  Choose your project and complete the purchase with our secure payment system. Multiple payment options available.
                </p>
                <ul className="text-gray-400 list-disc list-inside space-y-2">
                  <li>Secure checkout process</li>
                  <li>Multiple payment methods</li>
                  <li>Instant confirmation</li>
                </ul>
              </div>
              <div className="md:w-1/2">
                <img
                  src="https://via.placeholder.com/600x400?text=Secure+Purchase"
                  alt="Making purchase"
                  className="rounded-xl shadow-2xl border border-red-900/50"
                />
              </div>
            </motion.div>

            {/* Step 3: Text left, Image right */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col md:flex-row items-center gap-8 md:gap-12"
            >
              <div className="md:w-1/2 text-center md:text-left">
                <h3 className="text-2xl md:text-3xl font-bold mb-4 text-red-500">Step 3: Download & Integrate</h3>
                <p className="text-gray-300 mb-4">
                  Get instant access to your project files. Download and integrate into your workflow immediately.
                </p>
                <ul className="text-gray-400 list-disc list-inside space-y-2">
                  <li>One-click download</li>
                  <li>Comprehensive documentation</li>
                  <li>Ongoing support</li>
                </ul>
              </div>
              <div className="md:w-1/2">
                <img
                  src="https://via.placeholder.com/600x400?text=Download+&+Build"
                  alt="Downloading project"
                  className="rounded-xl shadow-2xl border border-red-900/50"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Popular Tech Stacks */}
      {popularTech.length > 0 && (
        <section className="py-16 md:py-24 bg-black">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white" data-testid="text-tech-title">
                Popular Technologies
              </h2>
              <p className="text-gray-400 text-lg" data-testid="text-tech-subtitle">
                Projects built with the latest and greatest
              </p>
            </div>

            <div className="flex flex-wrap gap-3 justify-center">
              {popularTech.map((tech, index) => (
                <Badge key={index} variant="secondary" className="text-sm px-4 py-2 bg-red-900/50 text-red-200 border-red-900" data-testid={`badge-tech-${index}`}>
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 md:px-8 text-center">
          <div className="bg-gradient-to-br from-red-900/20 to-red-900/5 rounded-2xl p-8 md:p-12 space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold text-white" data-testid="text-cta-title">
              Ready to Accelerate Your Development?
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto" data-testid="text-cta-subtitle">
              Browse our collection of premium software projects and start building amazing things today.
            </p>
            <Link href="/projects">
              <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white" data-testid="button-cta-browse">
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