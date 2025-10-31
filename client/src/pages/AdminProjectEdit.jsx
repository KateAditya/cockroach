import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import ProjectForm from "@/components/ProjectForm";

export default function AdminProjectEdit() {
  const [, params] = useRoute("/admin/projects/:id/edit");
  const projectId = params?.id;

  const { data: project, isLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
    enabled: !!projectId,
  });

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="mb-8">
          <Link href="/admin/projects">
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Projects
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="max-w-4xl">
            <Skeleton className="h-96 w-full" />
          </div>
        ) : project ? (
          <ProjectForm project={project} isEdit={true} />
        ) : (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4" data-testid="text-not-found">
              Project Not Found
            </h2>
            <Link href="/admin/projects">
              <Button data-testid="button-back-to-projects">Back to Projects</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
