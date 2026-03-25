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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, BookOpen, CheckCircle, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { Book, UserProfile } from "../../backend.d";
import { useActor } from "../../hooks/useActor";

const timeToDate = (t: bigint): Date => new Date(Number(t / 1_000_000n));
const formatDate = (t: bigint) =>
  timeToDate(t).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

interface Props {
  profile: UserProfile;
}

export default function MyIssues({ profile }: Props) {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const memberID = profile.entityID;
  const enabled = !!actor && !isFetching;

  const { data: records, isLoading } = useQuery({
    queryKey: ["myIssues", String(memberID)],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBooksByMember(memberID);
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

  const bookMap = useMemo(
    () =>
      new Map((books ?? []).map((b): [string, Book] => [String(b.bookID), b])),
    [books],
  );

  const active = useMemo(
    () => (records ?? []).filter((r) => !r.returnDate),
    [records],
  );
  const history = useMemo(
    () => (records ?? []).filter((r) => !!r.returnDate),
    [records],
  );
  const overdue = useMemo(
    () => active.filter((r) => new Date() > timeToDate(r.dueDate)),
    [active],
  );

  const [fines, setFines] = useState<Map<string, bigint>>(new Map());

  useEffect(() => {
    if (!overdue.length || !actor) return;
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
      qc.invalidateQueries({ queryKey: ["myIssues"] });
      toast.success("Fine marked as paid!");
    },
    onError: () => toast.error("Failed to update"),
  });

  if (isLoading)
    return (
      <div
        className="flex justify-center py-20"
        data-ocid="member.loading_state"
      >
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );

  return (
    <div>
      <Tabs defaultValue="active" data-ocid="member.tab">
        <TabsList className="mb-6">
          <TabsTrigger value="active" data-ocid="member.tab">
            Active Issues{" "}
            <Badge className="ml-2" variant="secondary">
              {active.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="history" data-ocid="member.tab">
            History{" "}
            <Badge className="ml-2" variant="secondary">
              {history.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="fines" data-ocid="member.tab">
            Fines{" "}
            <Badge
              className="ml-2"
              variant={
                overdue.some((r) => !r.finePaid) ? "destructive" : "secondary"
              }
            >
              {overdue.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <div className="bg-card border border-border rounded-lg overflow-hidden shadow-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Issue ID</TableHead>
                  <TableHead>Book</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {active.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center py-12 text-muted-foreground"
                      data-ocid="member.empty_state"
                    >
                      <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      No active issues.
                    </TableCell>
                  </TableRow>
                )}
                {active.map((r, i) => (
                  <TableRow
                    key={String(r.issueID)}
                    data-ocid={`member.item.${i + 1}`}
                  >
                    <TableCell className="font-mono text-xs">
                      {String(r.issueID)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {bookMap.get(String(r.bookID))?.title ??
                        `Book #${r.bookID}`}
                    </TableCell>
                    <TableCell>{formatDate(r.issueDate)}</TableCell>
                    <TableCell>{formatDate(r.dueDate)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          new Date() > timeToDate(r.dueDate)
                            ? "destructive"
                            : "default"
                        }
                      >
                        {new Date() > timeToDate(r.dueDate)
                          ? "Overdue"
                          : "Active"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <div className="bg-card border border-border rounded-lg overflow-hidden shadow-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Issue ID</TableHead>
                  <TableHead>Book</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Return Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-12 text-muted-foreground"
                      data-ocid="member.empty_state"
                    >
                      <CheckCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      No history yet.
                    </TableCell>
                  </TableRow>
                )}
                {history.map((r, i) => (
                  <TableRow
                    key={String(r.issueID)}
                    data-ocid={`member.item.${i + 1}`}
                  >
                    <TableCell className="font-mono text-xs">
                      {String(r.issueID)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {bookMap.get(String(r.bookID))?.title ??
                        `Book #${r.bookID}`}
                    </TableCell>
                    <TableCell>{formatDate(r.issueDate)}</TableCell>
                    <TableCell>
                      {r.returnDate ? formatDate(r.returnDate) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="fines">
          <div className="bg-card border border-border rounded-lg overflow-hidden shadow-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Issue ID</TableHead>
                  <TableHead>Book</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Fine</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {overdue.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-12 text-muted-foreground"
                      data-ocid="member.empty_state"
                    >
                      <CheckCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      No overdue fines.
                    </TableCell>
                  </TableRow>
                )}
                {overdue.map((r, i) => (
                  <TableRow
                    key={String(r.issueID)}
                    data-ocid={`member.item.${i + 1}`}
                  >
                    <TableCell className="font-mono text-xs">
                      {String(r.issueID)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {bookMap.get(String(r.bookID))?.title ??
                        `Book #${r.bookID}`}
                    </TableCell>
                    <TableCell className="text-destructive">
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
                      {!r.finePaid ? (
                        <Button
                          data-ocid={`member.secondary_button.${i + 1}`}
                          size="sm"
                          variant="outline"
                          onClick={() => markPaidMut.mutate(r.issueID)}
                          disabled={markPaidMut.isPending}
                        >
                          <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Pay
                          Fine
                        </Button>
                      ) : (
                        <span className="text-xs text-green-600">✓ Paid</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
