import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Check, Download, Tag } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import ProjectCard from "@/components/ProjectCard";

export default function ProjectDetail() {
  const [, params] = useRoute("/project/:id");
  const projectId = params?.id;

  const { data: project, isLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
    enabled: !!projectId,
  });

  const { data: allProjects = [] } = useQuery({
    queryKey: ["/api/projects"],
  });

  const { data: category } = useQuery({
    queryKey: [`/api/categories/${project?.categoryId}`],
    enabled: !!project?.categoryId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <Skeleton className="h-10 w-32 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="aspect-video w-full" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div>
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" data-testid="text-not-found">Project Not Found</h1>
          <Link href="/projects">
            <Button data-testid="button-back-to-projects">Back to Projects</Button>
          </Link>
        </div>
      </div>
    );
  }

  const originalPrice = parseFloat(project.price);
  const discountPercent = parseFloat(project.discount || 0);
  const discountedPrice = originalPrice - (originalPrice * discountPercent / 100);
  const hasDiscount = discountPercent > 0;

  const relatedProjects = allProjects
    .filter(p => p.categoryId === project.categoryId && p.id !== project.id)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <Link href="/projects">
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Projects
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Project Image */}
            <div className="aspect-video rounded-xl overflow-hidden border bg-muted">
              <img
                src={project.imageUrl}
                alt={project.title}
                className="w-full h-full object-cover"
                data-testid="img-project"
              />
            </div>

            {/* Project Info */}
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <h1 className="text-4xl font-bold" data-testid="text-project-title">
                    {project.title}
                  </h1>
                  {hasDiscount && (
                    <Badge variant="destructive" className="text-sm" data-testid="badge-discount">
                      {discountPercent}% OFF
                    </Badge>
                  )}
                </div>
                
                {category && (
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm text-muted-foreground">Category:</span>
                    <Link href={`/category/${category.id}`}>
                      <Badge variant="secondary" className="hover-elevate cursor-pointer" data-testid="badge-category">
                        {category.name}
                      </Badge>
                    </Link>
                  </div>
                )}
              </div>

              <Separator />

              {/* Description */}
              <div>
                <h2 className="text-2xl font-semibold mb-4" data-testid="text-description-heading">
                  Description
                </h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap" data-testid="text-description">
                  {project.description}
                </p>
              </div>

              <Separator />

              {/* Tech Stack */}
              <div>
                <h2 className="text-2xl font-semibold mb-4" data-testid="text-tech-heading">
                  Technologies Used
                </h2>
                <div className="flex flex-wrap gap-3">
                  {project.techStack.map((tech, index) => (
                    <Badge key={index} variant="secondary" className="text-sm px-4 py-2" data-testid={`badge-tech-${index}`}>
                      <Tag className="h-4 w-4 mr-2" />
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Purchase Card */}
          <div className="lg:sticky lg:top-24 self-start">
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-purchase-heading">Purchase Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Price */}
                <div>
                  {hasDiscount && (
                    <div className="text-sm text-muted-foreground line-through mb-2" data-testid="text-original-price">
                      Original Price: {formatCurrency(originalPrice)}
                    </div>
                  )}
                  <div className="text-4xl font-bold text-primary" data-testid="text-final-price">
                    {formatCurrency(discountedPrice)}
                  </div>
                  {hasDiscount && (
                    <div className="text-sm text-green-600 dark:text-green-400 mt-1" data-testid="text-savings">
                      You save {formatCurrency(originalPrice - discountedPrice)} ({discountPercent}%)
                    </div>
                  )}
                </div>

                {/* Add-ons */}
                {project.addons?.length > 0 && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold">Available Add-ons</h3>
                      {project.addons.map((addon, index) => (
                        <div key={index} className="flex items-center justify-between p-2 rounded bg-muted/50">
                          <span>{addon.name}</span>
                          <span className="font-medium">{formatCurrency(addon.price)}</span>
                        </div>
                      ))}
                    </div>
                    <Separator />
                  </>
                )}

                {/* What's Included */}
                <div>
                  <h3 className="font-semibold mb-3" data-testid="text-whats-included">
                    What's Included with Base Package
                  </h3>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>Complete source code</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>One-time purchase, lifetime access</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>Secure instant download</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>7-day money-back guarantee</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
              <CardFooter>
                <Link href={`/checkout/${project.id}`} className="w-full">
                  <Button className="w-full" size="lg" data-testid="button-buy-now">
                    <Download className="h-5 w-5 mr-2" />
                    Buy Now
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </div>

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <div className="mt-16 md:mt-24">
            <h2 className="text-3xl font-bold mb-8" data-testid="text-related-heading">
              More from {category?.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedProjects.map((relatedProject) => (
                <ProjectCard key={relatedProject.id} project={relatedProject} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}