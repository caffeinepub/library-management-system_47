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
import { AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { IssueRecord } from "../../backend.d";
import { useActor } from "../../hooks/useActor";

const timeToDate = (t: bigint): Date => new Date(Number(t / 1_000_000n));
const formatDate = (t: bigint) =>
  timeToDate(t).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export default function OverdueFinesSection() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const enabled = !!actor && !isFetching;

  const { data: overdue, isLoading } = useQuery({
    queryKey: ["overdue"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOverdueBooks();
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

  const [fines, setFines] = useState<Map<string, bigint>>(new Map());

  useEffect(() => {
    if (!overdue || !actor) return;
    Promise.all(
      overdue.map((r) =>
        actor
          .calculateFine(r.issueID)
          .then((fine) => ({ id: String(r.issueID), fine })),
      ),
    ).then((results) => {
      const map = new Map<string, bigint>();
      for (const { id, fine } of results) {
        map.set(id, fine);
      }
      setFines(map);
    });
  }, [overdue, actor]);

  const markPaidMut = useMutation({
    mutationFn: async (issueID: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.markFinePaid(issueID);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["overdue"] });
      toast.success("Fine marked as paid!");
    },
    onError: () => toast.error("Failed to mark fine as paid"),
  });

  const bookMap = new Map(
    (books ?? []).map((b) => [String(b.bookID), b.title]),
  );
  const memberMap = new Map(
    (members ?? []).map((m) => [String(m.memberID), m.name]),
  );

  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold">
          Overdue Books & Fines
        </h2>
        <p className="text-muted-foreground">
          {overdue?.length ?? 0} overdue records — Fine: ₹5/day after due date
        </p>
      </div>

      {isLoading ? (
        <div
          className="flex justify-center py-20"
          data-ocid="fines.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg overflow-hidden shadow-card">
          <Table data-ocid="fines.table">
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Issue ID</TableHead>
                <TableHead>Book</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Fine</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {overdue?.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-12 text-muted-foreground"
                    data-ocid="fines.empty_state"
                  >
                    <CheckCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No overdue books.
                  </TableCell>
                </TableRow>
              )}
              {(overdue ?? []).map((r: IssueRecord, i: number) => (
                <TableRow
                  key={String(r.issueID)}
                  className="hover:bg-muted/30"
                  data-ocid={`fines.item.${i + 1}`}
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
                  <TableCell className="text-sm text-destructive font-medium">
                    {formatDate(r.dueDate)}
                  </TableCell>
                  <TableCell className="font-semibold text-destructive">
                    ₹{String(fines.get(String(r.issueID)) ?? 0n)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={r.finePaid ? "default" : "destructive"}>
                      {r.finePaid ? "Paid" : "Unpaid"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {!r.finePaid && (
                      <Button
                        data-ocid={`fines.secondary_button.${i + 1}`}
                        size="sm"
                        variant="outline"
                        onClick={() => markPaidMut.mutate(r.issueID)}
                        disabled={markPaidMut.isPending}
                      >
                        <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Mark Paid
                      </Button>
                    )}
                    {r.finePaid && (
                      <span className="text-xs text-green-600 flex items-center justify-end gap-1">
                        <CheckCircle className="w-3 h-3" /> Paid
                      </span>
                    )}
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
