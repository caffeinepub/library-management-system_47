import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookMarked, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useActor } from "../../hooks/useActor";

const timeToDate = (t: bigint): Date => new Date(Number(t / 1_000_000n));
const formatDate = (t: bigint) =>
  timeToDate(t).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export default function ReturnBookSection() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const enabled = !!actor && !isFetching;

  const { data: issued, isLoading } = useQuery({
    queryKey: ["issued"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCurrentlyIssuedBooks();
    },
    enabled,
  });
  const { data: books } = useQuery({
    queryKey: ["books"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBooks();
    },
    enabled,
  });
  const { data: members } = useQuery({
    queryKey: ["members"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMembers();
    },
    enabled,
  });

  const returnMut = useMutation({
    mutationFn: async (issueID: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.returnBook(issueID);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["issued"] });
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["overdue"] });
      toast.success("Book returned successfully!");
    },
    onError: () => toast.error("Failed to return book"),
  });

  const bookMap = new Map(
    (books ?? []).map((b) => [String(b.bookID), b.title]),
  );
  const memberMap = new Map(
    (members ?? []).map((m) => [String(m.memberID), m.name]),
  );

  const isOverdue = (dueDate: bigint) => new Date() > timeToDate(dueDate);

  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold">Return Book</h2>
        <p className="text-muted-foreground">
          {issued?.length ?? 0} books currently issued
        </p>
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-20"
          data-ocid="return.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg overflow-hidden shadow-card">
          <Table data-ocid="return.table">
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Issue ID</TableHead>
                <TableHead>Book Title</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {issued?.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-12 text-muted-foreground"
                    data-ocid="return.empty_state"
                  >
                    <BookMarked className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No books currently issued.
                  </TableCell>
                </TableRow>
              )}
              {issued?.map((r, i) => (
                <TableRow
                  key={String(r.issueID)}
                  className="hover:bg-muted/30"
                  data-ocid={`return.item.${i + 1}`}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {String(r.issueID)}
                  </TableCell>
                  <TableCell className="font-medium">
                    {bookMap.get(String(r.bookID)) ?? `Book #${r.bookID}`}
                  </TableCell>
                  <TableCell>
                    {memberMap.get(String(r.memberID)) ??
                      `Member #${r.memberID}`}
                  </TableCell>
                  <TableCell className="text-sm">
                    {formatDate(r.issueDate)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {formatDate(r.dueDate)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={isOverdue(r.dueDate) ? "destructive" : "default"}
                    >
                      {isOverdue(r.dueDate) ? "Overdue" : "Active"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      data-ocid={`return.secondary_button.${i + 1}`}
                      size="sm"
                      variant="outline"
                      onClick={() => returnMut.mutate(r.issueID)}
                      disabled={returnMut.isPending}
                    >
                      <RotateCcw className="w-3.5 h-3.5 mr-1" /> Return
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
