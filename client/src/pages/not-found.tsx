import { Link } from "wouter";
import Seo from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { FileQuestion, Heart } from "lucide-react";

export default function NotFound() {
  return (
    <>
      <Seo
        title="Not Found"
        description="This page does not exist."
        path="/404"
      />

      <div className="mx-auto max-w-2xl py-10">
        <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/60 via-card/60 to-card/60 p-8 shadow-premium">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-12 -top-16 h-56 w-56 rounded-full bg-primary/12 blur-3xl" />
            <div className="absolute -bottom-10 -right-10 h-52 w-52 rounded-full bg-accent/10 blur-3xl" />
          </div>

          <div className="relative grid gap-5 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl border border-border/70 bg-card/70 shadow-sm">
              <FileQuestion className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-4xl leading-tight">Page not found</h1>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                The link is missing, but the love is not.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Link href="/" className="w-full sm:w-auto">
                <Button
                  data-testid="notfound-home"
                  className="h-12 w-full rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25"
                >
                  <Heart className="mr-2 h-4 w-4" />
                  Back to Valentine
                </Button>
              </Link>

              <Link href="/gallery" className="w-full sm:w-auto">
                <Button
                  data-testid="notfound-gallery"
                  variant="outline"
                  className="h-12 w-full rounded-2xl border-border/70 bg-card/60 shadow-sm hover:bg-[hsl(var(--primary)_/_0.08)]"
                >
                  Go to Gallery
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
