import { useMemo, useState } from "react";
import Seo from "@/components/Seo";
import SectionHeading from "@/components/SectionHeading";
import EmptyState from "@/components/EmptyState";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useCreateMemory, useDeleteMemory, useMemories, useUpdateMemory } from "@/hooks/use-memories";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { NotebookPen, Pencil, Plus, Trash2, Sparkles } from "lucide-react";
import type { MemoryResponse } from "@shared/schema";
import { z } from "zod";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  note: z.string().min(1, "Note is required"),
  sortOrder: z.coerce.number().int().min(0),
});

export default function Notes() {
  const { toast } = useToast();
  const { data, isLoading, error } = useMemories();
  const create = useCreateMemory();
  const update = useUpdateMemory();
  const del = useDeleteMemory();

  const [query, setQuery] = useState("");

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MemoryResponse | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(0);

  const items = useMemo(() => {
    const list = (data ?? []).slice();
    const filtered = list.filter((m) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        (m.title ?? "").toLowerCase().includes(q) || (m.note ?? "").toLowerCase().includes(q)
      );
    });
    filtered.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    return filtered;
  }, [data, query]);

  function resetForm() {
    setTitle("");
    setNote("");
    setSortOrder(0);
  }

  function startCreate() {
    setEditing(null);
    resetForm();
    setOpen(true);
  }

  function startEdit(m: MemoryResponse) {
    setEditing(m);
    setTitle(m.title ?? "");
    setNote(m.note ?? "");
    setSortOrder(m.sortOrder ?? 0);
    setOpen(true);
  }

  async function submit() {
    const parsed = formSchema.safeParse({ title, note, sortOrder });
    if (!parsed.success) {
      toast({
        title: "Check the form",
        description: parsed.error.errors[0]?.message ?? "Invalid input",
        variant: "destructive",
      });
      return;
    }
    try {
      if (!editing) {
        await create.mutateAsync(parsed.data);
        toast({ title: "Saved", description: "A new love note added." });
      } else {
        await update.mutateAsync({ id: editing.id, updates: parsed.data });
        toast({ title: "Updated", description: "Note updated." });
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
      toast({ title: "Deleted", description: "Removed." });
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

  return (
    <>
      <Seo
        title="Love Notes"
        description="Write little notes, save memories, and keep them organized."
        path="/notes"
      />

      <div className="space-y-7">
        <SectionHeading
          eyebrow="Words that stay warm"
          title="Love Notes"
          description="A list of memories and notes you can keep refining. Sort order controls the reading flow."
          testId="notes-heading"
          right={
            <Button
              data-testid="notes-add"
              onClick={startCreate}
              className="rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Note
            </Button>
          }
        />

        <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
          <div className="rounded-2xl border border-border/70 bg-card/60 p-3 shadow-sm">
            <Label htmlFor="notes-search" className="sr-only">
              Search notes
            </Label>
            <Input
              id="notes-search"
              data-testid="notes-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles or text..."
              className="h-12 rounded-xl border-border/70 bg-card/50 focus-visible:ring-4 focus-visible:ring-ring/20"
            />
          </div>

          <div className="text-right text-xs text-muted-foreground" data-testid="notes-count">
            {items.length} notes
          </div>
        </div>

        {isLoading ? (
          <div
            className="animate-pop-in rounded-3xl border border-border/70 bg-card/60 p-10 text-center text-sm text-muted-foreground"
            data-testid="notes-loading"
          >
            Loading notes...
          </div>
        ) : error ? (
          <div
            className="animate-pop-in rounded-3xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive"
            data-testid="notes-error"
          >
            {(error as any)?.message ?? "Failed to load notes"}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            testId="notes-empty"
            icon={<NotebookPen className="h-6 w-6 text-primary" />}
            title="No notes yet"
            description="Create your first memory note. Keep it short or write a whole letter."
            actionLabel="Add a note"
            onAction={startCreate}
          />
        ) : (
          <div className="grid gap-4" data-testid="notes-list">
            {items.map((m) => (
              <div
                key={m.id}
                className="
                  group relative overflow-hidden rounded-3xl border border-border/70
                  bg-gradient-to-br from-card/70 via-card/60 to-secondary/40
                  p-5 shadow-sm transition-all duration-300
                  hover:-translate-y-1 hover:shadow-lg
                "
                data-testid={`memory-card-${m.id}`}
              >
                <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
                  <div className="absolute -bottom-10 -right-10 h-44 w-44 rounded-full bg-accent/10 blur-3xl" />
                </div>

                <div className="relative flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="font-display text-xl leading-tight" data-testid={`memory-title-${m.id}`}>
                        {m.title}
                      </div>
                      <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-semibold text-muted-foreground">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        Order {m.sortOrder}
                      </div>
                    </div>
                    <p
                      className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground"
                      data-testid={`memory-note-${m.id}`}
                    >
                      {m.note}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <Button
                      data-testid={`memory-edit-${m.id}`}
                      variant="outline"
                      onClick={() => startEdit(m)}
                      className="h-10 rounded-2xl border-border/70 bg-card/60 shadow-sm hover:bg-[hsl(var(--primary)_/_0.08)]"
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      data-testid={`memory-delete-${m.id}`}
                      variant="outline"
                      onClick={() => {
                        setDeleteId(m.id);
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
              <DialogTitle className="font-display text-2xl" data-testid="memory-dialog-title">
                {editing ? "Edit note" : "Add note"}
              </DialogTitle>
            </DialogHeader>

            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="memory-title">Title</Label>
                <Input
                  id="memory-title"
                  data-testid="memory-title-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="A tiny headline"
                  className="h-12 rounded-2xl border-2 border-border/70 bg-card/60 focus:border-primary focus:ring-4 focus:ring-ring/20"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="memory-note">Note</Label>
                <Textarea
                  id="memory-note"
                  data-testid="memory-note-input"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Write something warm..."
                  className="min-h-[140px] rounded-2xl border-2 border-border/70 bg-card/60 focus:border-primary focus:ring-4 focus:ring-ring/20"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="memory-order">Sort order</Label>
                <Input
                  id="memory-order"
                  data-testid="memory-order-input"
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="h-12 rounded-2xl border-2 border-border/70 bg-card/60 focus:border-primary focus:ring-4 focus:ring-ring/20"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  data-testid="memory-cancel"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="h-12 rounded-2xl border-border/70 bg-card/60"
                >
                  Cancel
                </Button>
                <Button
                  data-testid="memory-save"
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
          title="Delete this note?"
          description="This removes the note permanently."
          onConfirm={confirmDelete}
          testId="memory-delete-confirm"
        />
      </div>
    </>
  );
}
