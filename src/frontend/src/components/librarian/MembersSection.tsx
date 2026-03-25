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
import { Loader2, Pencil, Plus, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Member } from "../../backend.d";
import { useActor } from "../../hooks/useActor";

const timeToDate = (t: bigint): Date => new Date(Number(t / 1_000_000n));
const formatDate = (t: bigint) =>
  timeToDate(t).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

type MemberForm = { name: string; email: string; phone: string };
const emptyForm: MemberForm = { name: "", email: "", phone: "" };

export default function MembersSection() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const enabled = !!actor && !isFetching;

  const { data: members, isLoading } = useQuery({
    queryKey: ["members"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMembers();
    },
    enabled,
  });

  const [showAdd, setShowAdd] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [form, setForm] = useState<MemberForm>(emptyForm);

  const addMut = useMutation({
    mutationFn: async (f: MemberForm) => {
      if (!actor) throw new Error("No actor");
      return actor.addMember(f.name, f.email, f.phone);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["members"] });
      toast.success("Member added!");
      setShowAdd(false);
      setForm(emptyForm);
    },
    onError: () => toast.error("Failed to add member"),
  });

  const updateMut = useMutation({
    mutationFn: async (f: MemberForm & { id: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateMember(f.id, f.name, f.email, f.phone);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["members"] });
      toast.success("Member updated!");
      setEditMember(null);
    },
    onError: () => toast.error("Failed to update member"),
  });

  const deleteMut = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteMember(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["members"] });
      toast.success("Member deleted!");
    },
    onError: () => toast.error("Failed to delete member"),
  });

  const openEdit = (m: Member) => {
    setEditMember(m);
    setForm({ name: m.name, email: m.email, phone: m.phone });
  };
  const f = (k: keyof MemberForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const FormFields = (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>Name</Label>
        <Input
          data-ocid="members.input"
          value={form.name}
          onChange={f("name")}
          placeholder="Full name"
        />
      </div>
      <div className="space-y-1">
        <Label>Email</Label>
        <Input
          data-ocid="members.input"
          type="email"
          value={form.email}
          onChange={f("email")}
          placeholder="email@example.com"
        />
      </div>
      <div className="space-y-1">
        <Label>Phone</Label>
        <Input
          data-ocid="members.input"
          value={form.phone}
          onChange={f("phone")}
          placeholder="+91 99999 99999"
        />
      </div>
    </div>
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold">Members</h2>
          <p className="text-muted-foreground">
            {members?.length ?? 0} registered members
          </p>
        </div>
        <Button
          data-ocid="members.open_modal_button"
          onClick={() => {
            setShowAdd(true);
            setForm(emptyForm);
          }}
        >
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-20"
          data-ocid="members.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg overflow-hidden shadow-card">
          <Table data-ocid="members.table">
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-16">ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members?.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-12 text-muted-foreground"
                    data-ocid="members.empty_state"
                  >
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No members yet.
                  </TableCell>
                </TableRow>
              )}
              {members?.map((m, i) => (
                <TableRow
                  key={String(m.memberID)}
                  className="hover:bg-muted/30"
                  data-ocid={`members.item.${i + 1}`}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {String(m.memberID)}
                  </TableCell>
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell className="text-sm">{m.email}</TableCell>
                  <TableCell className="text-sm">{m.phone}</TableCell>
                  <TableCell className="text-sm">
                    {formatDate(m.membershipDate)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        data-ocid={`members.edit_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(m)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        data-ocid={`members.delete_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => deleteMut.mutate(m.memberID)}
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
        <DialogContent data-ocid="members.dialog">
          <DialogHeader>
            <DialogTitle>Add New Member</DialogTitle>
          </DialogHeader>
          {FormFields}
          <DialogFooter>
            <Button
              variant="outline"
              data-ocid="members.cancel_button"
              onClick={() => setShowAdd(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="members.submit_button"
              onClick={() => addMut.mutate(form)}
              disabled={addMut.isPending || !form.name}
            >
              {addMut.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Add Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!editMember}
        onOpenChange={(o) => !o && setEditMember(null)}
      >
        <DialogContent data-ocid="members.dialog">
          <DialogHeader>
            <DialogTitle>Edit Member</DialogTitle>
          </DialogHeader>
          {FormFields}
          <DialogFooter>
            <Button
              variant="outline"
              data-ocid="members.cancel_button"
              onClick={() => setEditMember(null)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="members.save_button"
              onClick={() =>
                editMember &&
                updateMut.mutate({ ...form, id: editMember.memberID })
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
