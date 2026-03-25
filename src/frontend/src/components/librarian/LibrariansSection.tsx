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
import { Loader2, Pencil, Plus, Trash2, UserCog } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Librarian } from "../../backend.d";
import { useActor } from "../../hooks/useActor";

type LibForm = { name: string; contactDetails: string };
const emptyForm: LibForm = { name: "", contactDetails: "" };

export default function LibrariansSection() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const enabled = !!actor && !isFetching;

  const { data: librarians, isLoading } = useQuery({
    queryKey: ["librarians"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllLibrarians();
    },
    enabled,
  });

  const [showAdd, setShowAdd] = useState(false);
  const [editLib, setEditLib] = useState<Librarian | null>(null);
  const [form, setForm] = useState<LibForm>(emptyForm);

  const addMut = useMutation({
    mutationFn: async (f: LibForm) => {
      if (!actor) throw new Error("No actor");
      return actor.addLibrarian(f.name, f.contactDetails);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["librarians"] });
      toast.success("Librarian added!");
      setShowAdd(false);
      setForm(emptyForm);
    },
    onError: () => toast.error("Failed to add librarian"),
  });

  const updateMut = useMutation({
    mutationFn: async (f: LibForm & { id: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateLibrarian(f.id, f.name, f.contactDetails);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["librarians"] });
      toast.success("Librarian updated!");
      setEditLib(null);
    },
    onError: () => toast.error("Failed to update librarian"),
  });

  const deleteMut = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteLibrarian(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["librarians"] });
      toast.success("Librarian deleted!");
    },
    onError: () => toast.error("Failed to delete librarian"),
  });

  const openEdit = (l: Librarian) => {
    setEditLib(l);
    setForm({ name: l.name, contactDetails: l.contactDetails });
  };
  const f = (k: keyof LibForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const FormFields = (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>Name</Label>
        <Input
          data-ocid="librarians.input"
          value={form.name}
          onChange={f("name")}
          placeholder="Full name"
        />
      </div>
      <div className="space-y-1">
        <Label>Contact Details</Label>
        <Input
          data-ocid="librarians.input"
          value={form.contactDetails}
          onChange={f("contactDetails")}
          placeholder="Phone / email"
        />
      </div>
    </div>
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold">Librarians</h2>
          <p className="text-muted-foreground">
            {librarians?.length ?? 0} librarians on staff
          </p>
        </div>
        <Button
          data-ocid="librarians.open_modal_button"
          onClick={() => {
            setShowAdd(true);
            setForm(emptyForm);
          }}
        >
          <Plus className="w-4 h-4 mr-2" /> Add Librarian
        </Button>
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-20"
          data-ocid="librarians.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg overflow-hidden shadow-card">
          <Table data-ocid="librarians.table">
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-16">ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Contact Details</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {librarians?.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center py-12 text-muted-foreground"
                    data-ocid="librarians.empty_state"
                  >
                    <UserCog className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No librarians added yet.
                  </TableCell>
                </TableRow>
              )}
              {librarians?.map((l, i) => (
                <TableRow
                  key={String(l.librarianID)}
                  className="hover:bg-muted/30"
                  data-ocid={`librarians.item.${i + 1}`}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {String(l.librarianID)}
                  </TableCell>
                  <TableCell className="font-medium">{l.name}</TableCell>
                  <TableCell className="text-sm">{l.contactDetails}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        data-ocid={`librarians.edit_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(l)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        data-ocid={`librarians.delete_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => deleteMut.mutate(l.librarianID)}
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
        <DialogContent data-ocid="librarians.dialog">
          <DialogHeader>
            <DialogTitle>Add Librarian</DialogTitle>
          </DialogHeader>
          {FormFields}
          <DialogFooter>
            <Button
              variant="outline"
              data-ocid="librarians.cancel_button"
              onClick={() => setShowAdd(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="librarians.submit_button"
              onClick={() => addMut.mutate(form)}
              disabled={addMut.isPending || !form.name}
            >
              {addMut.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Add Librarian
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editLib} onOpenChange={(o) => !o && setEditLib(null)}>
        <DialogContent data-ocid="librarians.dialog">
          <DialogHeader>
            <DialogTitle>Edit Librarian</DialogTitle>
          </DialogHeader>
          {FormFields}
          <DialogFooter>
            <Button
              variant="outline"
              data-ocid="librarians.cancel_button"
              onClick={() => setEditLib(null)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="librarians.save_button"
              onClick={() =>
                editLib &&
                updateMut.mutate({ ...form, id: editLib.librarianID })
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
