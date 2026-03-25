import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Book } from "../../backend.d";
import { useActor } from "../../hooks/useActor";

type BookForm = {
  title: string;
  author: string;
  publisher: string;
  year: string;
  copies: string;
};
const emptyForm: BookForm = {
  title: "",
  author: "",
  publisher: "",
  year: "",
  copies: "",
};

export default function BooksSection() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const enabled = !!actor && !isFetching;

  const { data: books, isLoading } = useQuery({
    queryKey: ["books"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBooks();
    },
    enabled,
  });

  const [showAdd, setShowAdd] = useState(false);
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [form, setForm] = useState<BookForm>(emptyForm);

  const addMut = useMutation({
    mutationFn: async (f: BookForm) => {
      if (!actor) throw new Error("No actor");
      return actor.addBook(
        f.title,
        f.author,
        f.publisher,
        BigInt(f.year),
        BigInt(f.copies),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
      toast.success("Book added!");
      setShowAdd(false);
      setForm(emptyForm);
    },
    onError: () => toast.error("Failed to add book"),
  });

  const updateMut = useMutation({
    mutationFn: async (f: BookForm & { id: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateBook(
        f.id,
        f.title,
        f.author,
        f.publisher,
        BigInt(f.year),
        BigInt(f.copies),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
      toast.success("Book updated!");
      setEditBook(null);
    },
    onError: () => toast.error("Failed to update book"),
  });

  const deleteMut = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteBook(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
      toast.success("Book deleted!");
    },
    onError: () => toast.error("Failed to delete book"),
  });

  const openEdit = (b: Book) => {
    setEditBook(b);
    setForm({
      title: b.title,
      author: b.author,
      publisher: b.publisher,
      year: b.yearOfPublication.toString(),
      copies: b.totalCopies.toString(),
    });
  };

  const f = (k: keyof BookForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const BookFormFields = (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>Title</Label>
        <Input
          data-ocid="books.input"
          value={form.title}
          onChange={f("title")}
          placeholder="Book title"
        />
      </div>
      <div className="space-y-1">
        <Label>Author</Label>
        <Input
          data-ocid="books.input"
          value={form.author}
          onChange={f("author")}
          placeholder="Author name"
        />
      </div>
      <div className="space-y-1">
        <Label>Publisher</Label>
        <Input
          value={form.publisher}
          onChange={f("publisher")}
          placeholder="Publisher"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Year</Label>
          <Input
            type="number"
            value={form.year}
            onChange={f("year")}
            placeholder="2024"
          />
        </div>
        <div className="space-y-1">
          <Label>Total Copies</Label>
          <Input
            type="number"
            value={form.copies}
            onChange={f("copies")}
            placeholder="1"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold">Books</h2>
          <p className="text-muted-foreground">
            {books?.length ?? 0} books in collection
          </p>
        </div>
        <Button
          data-ocid="books.open_modal_button"
          onClick={() => {
            setShowAdd(true);
            setForm(emptyForm);
          }}
        >
          <Plus className="w-4 h-4 mr-2" /> Add Book
        </Button>
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-20"
          data-ocid="books.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg overflow-hidden shadow-card">
          <Table data-ocid="books.table">
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-16">ID</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Publisher</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {books?.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-12 text-muted-foreground"
                    data-ocid="books.empty_state"
                  >
                    <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No books yet. Add your first book.
                  </TableCell>
                </TableRow>
              )}
              {books?.map((b, i) => (
                <TableRow
                  key={String(b.bookID)}
                  className="hover:bg-muted/30"
                  data-ocid={`books.item.${i + 1}`}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {String(b.bookID)}
                  </TableCell>
                  <TableCell className="font-medium">{b.title}</TableCell>
                  <TableCell>{b.author}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {b.publisher}
                  </TableCell>
                  <TableCell>{String(b.yearOfPublication)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        b.availableCopies > 0n ? "default" : "destructive"
                      }
                    >
                      {String(b.availableCopies)}
                    </Badge>
                  </TableCell>
                  <TableCell>{String(b.totalCopies)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        data-ocid={`books.edit_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(b)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        data-ocid={`books.delete_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => deleteMut.mutate(b.bookID)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent data-ocid="books.dialog">
          <DialogHeader>
            <DialogTitle>Add New Book</DialogTitle>
          </DialogHeader>
          {BookFormFields}
          <DialogFooter>
            <Button
              variant="outline"
              data-ocid="books.cancel_button"
              onClick={() => setShowAdd(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="books.submit_button"
              onClick={() => addMut.mutate(form)}
              disabled={addMut.isPending || !form.title || !form.author}
            >
              {addMut.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Add Book
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editBook} onOpenChange={(o) => !o && setEditBook(null)}>
        <DialogContent data-ocid="books.dialog">
          <DialogHeader>
            <DialogTitle>Edit Book</DialogTitle>
          </DialogHeader>
          {BookFormFields}
          <DialogFooter>
            <Button
              variant="outline"
              data-ocid="books.cancel_button"
              onClick={() => setEditBook(null)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="books.save_button"
              onClick={() =>
                editBook && updateMut.mutate({ ...form, id: editBook.bookID })
              }
              disabled={updateMut.isPending}
            >
              {updateMut.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
