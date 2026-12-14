import { Link } from "react-router-dom";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { APP_ROUTES } from "@/routes/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground">
            <FileQuestion className="h-6 w-6" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-primary">
            404 Error
          </p>
          <h1 className="mt-1 text-xl font-semibold text-foreground">Page not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The route you requested does not exist or has been moved.
          </p>
          <Button asChild className="mt-6">
            <Link to={APP_ROUTES.dashboard}>
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
