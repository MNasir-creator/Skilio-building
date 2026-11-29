import type { Metadata } from "next";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { LoadingState } from "@/components/states/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "UI states" };

/** Internal reference page for the shared UI building blocks. */
export default function StyleguidePage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">UI states</h1>
        <p className="text-muted-foreground">
          Internal reference for buttons, badges and the loading, empty and error patterns.
        </p>
      </header>

      <section aria-labelledby="buttons" className="flex flex-col gap-4">
        <h2 id="buttons" className="text-lg font-semibold">
          Buttons
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section aria-labelledby="badges" className="flex flex-col gap-4">
        <h2 id="badges" className="text-lg font-semibold">
          Badges
        </h2>
        <div className="flex flex-wrap gap-3">
          <Badge>Python</Badge>
          <Badge variant="secondary">Medium</Badge>
          <Badge variant="outline">Draft</Badge>
          <Badge variant="sample">Sample data</Badge>
        </div>
      </section>

      <section aria-labelledby="states" className="flex flex-col gap-4">
        <h2 id="states" className="text-lg font-semibold">
          States
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Loading</CardTitle>
              <CardDescription>Skeletons with a screen-reader label.</CardDescription>
            </CardHeader>
            <CardContent>
              <LoadingState label="Loading example" />
            </CardContent>
          </Card>
          <EmptyState
            title="No problems solved yet"
            description="Solve your first problem to see it here."
            action={<Button size="sm">Browse problems</Button>}
          />
          <ErrorState
            action={
              <Button size="sm" variant="outline">
                Try again
              </Button>
            }
          />
        </div>
      </section>
    </div>
  );
}
