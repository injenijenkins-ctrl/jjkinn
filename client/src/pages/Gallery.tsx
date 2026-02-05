import { useMemo, useState } from "react";
import Seo from "@/components/Seo";
import SectionHeading from "@/components/SectionHeading";
import EmptyState from "@/components/EmptyState";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useCreatePhoto, useDeletePhoto, usePhotos, useUpdatePhoto } from "@/hooks/use-photos";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Image as ImageIcon, Pencil, Plus, Trash2, ArrowUpDown, Upload } from "lucide-react";
import type { PhotoResponse } from "@shared/schema";
import { z } from "zod";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useUpload } from "@/hooks/use-upload";

const formSchema = z.object({
  caption: z.string().min(1, "Caption is required"),
  imageUrl: z.string().min(1, "Image URL is required"),
  sortOrder: z.coerce.number().int().min(0),
});

export default function Gallery() {
  const { toast } = useToast();
  const { data, isLoading, error } = usePhotos();
  const create = useCreatePhoto();
  const update = useUpdatePhoto();
  const del = useDeletePhoto();

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"order" | "caption">("order");

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<PhotoResponse | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(0);

  const items = useMemo(() => {
    const list = (data ?? []).slice();
    const filtered = list.filter((p) =>
      (p.caption ?? "").toLowerCase().includes(query.trim().toLowerCase()),
    );
    filtered.sort((a, b) => {
      if (sort === "caption") return a.caption.localeCompare(b.caption);
      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    });
    return filtered;
  }, [data, query, sort]);

  function resetForm() {
    setCaption("");
    setImageUrl("");
    setSortOrder(0);
  }

  function startCreate() {
    setEditing(null);
    resetForm();
    setOpen(true);
  }

  function startEdit(p: PhotoResponse) {
    setEditing(p);
    setCaption(p.caption ?? "");
    setImageUrl(p.imageUrl ?? "");
    setSortOrder(p.sortOrder ?? 0);
    setOpen(true);
  }

  async function submit() {
    const parsed = formSchema.safeParse({ caption, imageUrl, sortOrder });
    if (!parsed.success) {
      const first = parsed.error.errors[0]?.message ?? "Invalid input";
      toast({ title: "Check the form", description: first, variant: "destructive" });
      return;
    }

    try {
      if (!editing) {
        await create.mutateAsync(parsed.data);
        toast({ title: "Added", description: "Photo saved to the gallery." });
      } else {
        await update.mutateAsync({ id: editing.id, updates: parsed.data });
        toast({ title: "Updated", description: "Photo updated." });
      }
      setOpen(false);
    } catch (e: any) {
      toast({
        title: "Could not save",
        description: e?.message ?? "Something went wrong",
        variant: "destructive",
      });
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    try {
      await del.mutateAsync(deleteId);
      toast({ title: "Deleted", description: "Photo removed." });
    } catch (e: any) {
      toast({
        title: "Could not delete",
        description: e?.message ?? "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setConfirmOpen(false);
      setDeleteId(null);
    }
  }

  const { getUploadParameters } = useUpload();

  const handleUploadComplete = (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const file = result.successful[0];
      const objectPath = file.response.body.objectPath;
      create.mutate({
        caption: "New memory",
        imageUrl: objectPath,
        sortOrder: (data?.length || 0) + 1,
      });
      toast({ title: "Photo uploaded", description: "Your photo has been added to the gallery." });
    }
  };

  return (
    <>
      <Seo
        title="Gallery"
        description="A grid of favorite moments. Add, edit, and curate the photos."
        path="/gallery"
      />

      <div className="space-y-7">
        <SectionHeading
          eyebrow="Memories you can scroll forever"
          title="Gallery"
          description="Upload from your phone or paste image URLs. Arrange with sort order for the perfect flow."
          testId="gallery-heading"
          right={
            <div className="flex flex-wrap gap-2">
              <ObjectUploader
                onGetUploadParameters={getUploadParameters}
                onComplete={handleUploadComplete}
                buttonClassName="rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25"
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload Photo
              </ObjectUploader>

              <Button
                data-testid="gallery-add"
                onClick={startCreate}
                variant="outline"
                className="rounded-2xl border-border/70 bg-card/60 shadow-sm hover:bg-[hsl(var(--primary)_/_0.08)]"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add URL
              </Button>

              <Button
                data-testid="gallery-sort"
                variant="outline"
                onClick={() => setSort((s) => (s === "order" ? "caption" : "order"))}
                className="rounded-2xl border-border/70 bg-card/60 shadow-sm hover:bg-[hsl(var(--primary)_/_0.08)]"
              >
                <ArrowUpDown className="mr-2 h-4 w-4" />
                Sort: {sort === "order" ? "Order" : "Caption"}
              </Button>
            </div>
          }
        />

        <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
          <div className="rounded-2xl border border-border/70 bg-card/60 p-3 shadow-sm">
            <Label htmlFor="gallery-search" className="sr-only">
              Search
            </Label>
            <Input
              id="gallery-search"
              data-testid="gallery-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search captions..."
              className="h-12 rounded-xl border-border/70 bg-card/50 focus-visible:ring-4 focus-visible:ring-ring/20"
            />
          </div>

          <div className="text-right text-xs text-muted-foreground" data-testid="gallery-count">
            {items.length} items
          </div>
        </div>

        {isLoading ? (
          <div
            className="animate-pop-in rounded-3xl border border-border/70 bg-card/60 p-10 text-center text-sm text-muted-foreground"
            data-testid="gallery-loading"
          >
            Loading gallery...
          </div>
        ) : error ? (
          <div
            className="animate-pop-in rounded-3xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive"
            data-testid="gallery-error"
          >
            {(error as any)?.message ?? "Failed to load gallery"}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            testId="gallery-empty"
            icon={<ImageIcon className="h-6 w-6 text-primary" />}
            title="No photos yet"
            description="Add the first one. A caption plus a URL is all you need."
            actionLabel="Add a photo"
            onAction={startCreate}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="gallery-grid">
            {items.map((p) => (
              <div
                key={p.id}
                className="
                  group relative overflow-hidden rounded-3xl border border-border/70
                  bg-card/60 shadow-sm transition-all duration-300
                  hover:-translate-y-1 hover:shadow-lg
                "
                data-testid={`photo-card-${p.id}`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <img
                    src={p.imageUrl}
                    alt={p.caption}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    data-testid={`photo-img-${p.id}`}
                    loading="lazy"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/0 opacity-80" />
                  <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                    Order {p.sortOrder}
                  </div>
                </div>

                <div className="p-4">
                  <div className="font-display text-lg leading-tight text-foreground" data-testid={`photo-caption-${p.id}`}>
                    {p.caption}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button
                      data-testid={`photo-edit-${p.id}`}
                      variant="outline"
                      onClick={() => startEdit(p)}
                      className="h-10 flex-1 rounded-2xl border-border/70 bg-card/60 shadow-sm hover:bg-[hsl(var(--primary)_/_0.08)]"
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      data-testid={`photo-delete-${p.id}`}
                      variant="outline"
                      onClick={() => {
                        setDeleteId(p.id);
                        setConfirmOpen(true);
                      }}
                      className="h-10 rounded-2xl border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="rounded-3xl border-border/70 bg-card/95 backdrop-blur">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl" data-testid="photo-dialog-title">
                {editing ? "Edit photo" : "Add photo"}
              </DialogTitle>
            </DialogHeader>

            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="photo-caption">Caption</Label>
                <Textarea
                  id="photo-caption"
                  data-testid="photo-caption-input"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="A tiny title for this moment"
                  className="min-h-[90px] rounded-2xl border-2 border-border/70 bg-card/60 focus:border-primary focus:ring-4 focus:ring-ring/20"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="photo-url">Image URL</Label>
                <Input
                  id="photo-url"
                  data-testid="photo-url-input"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-12 rounded-2xl border-2 border-border/70 bg-card/60 focus:border-primary focus:ring-4 focus:ring-ring/20"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="photo-order">Sort order</Label>
                <Input
                  id="photo-order"
                  data-testid="photo-order-input"
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="h-12 rounded-2xl border-2 border-border/70 bg-card/60 focus:border-primary focus:ring-4 focus:ring-ring/20"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  data-testid="photo-cancel"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="h-12 rounded-2xl border-border/70 bg-card/60"
                >
                  Cancel
                </Button>
                <Button
                  data-testid="photo-save"
                  onClick={submit}
                  disabled={create.isPending || update.isPending}
                  className="h-12 rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25"
                >
                  {create.isPending || update.isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Delete this photo?"
          description="This removes it from the gallery immediately."
          onConfirm={confirmDelete}
          testId="photo-delete-confirm"
        />
      </div>
    </>
  );
}
