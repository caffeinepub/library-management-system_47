import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookPlus, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../../hooks/useActor";

export default function IssueBookSection() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const enabled = !!actor && !isFetching;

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
  const { data: librarians } = useQuery({
    queryKey: ["librarians"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllLibrarians();
    },
    enabled,
  });

  const [bookID, setBookID] = useState("");
  const [memberID, setMemberID] = useState("");
  const [librarianID, setLibrarianID] = useState("");
  const [dueDate, setDueDate] = useState("");

  const issueMut = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const dd = new Date(dueDate);
      const ddTime = BigInt(dd.getTime()) * 1_000_000n;
      return actor.issueBook(
        BigInt(bookID),
        BigInt(memberID),
        BigInt(librarianID),
        ddTime,
      );
    },
    onSuccess: (issueID) => {
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["issued"] });
      toast.success(`Book issued! Issue ID: ${issueID}`);
      setBookID("");
      setMemberID("");
      setLibrarianID("");
      setDueDate("");
    },
    onError: () => toast.error("Failed to issue book"),
  });

  const availableBooks = books?.filter((b) => b.availableCopies > 0n) ?? [];
  const canSubmit = bookID && memberID && librarianID && dueDate;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold">Issue Book</h2>
        <p className="text-muted-foreground">
          Issue a book to a library member
        </p>
      </div>

      <div className="max-w-lg">
        <Card className="shadow-card border-border" data-ocid="issue.panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BookPlus className="w-5 h-5 text-primary" />
              Issue Form
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label>Book</Label>
              <Select value={bookID} onValueChange={setBookID}>
                <SelectTrigger data-ocid="issue.select">
                  <SelectValue placeholder="Select a book" />
                </SelectTrigger>
                <SelectContent>
                  {availableBooks.map((b) => (
                    <SelectItem key={String(b.bookID)} value={String(b.bookID)}>
                      {b.title} — {b.author} ({String(b.availableCopies)} left)
                    </SelectItem>
                  ))}
                  {availableBooks.length === 0 && (
                    <SelectItem value="__none__" disabled>
                      No books available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label>Member</Label>
              <Select value={memberID} onValueChange={setMemberID}>
                <SelectTrigger data-ocid="issue.select">
                  <SelectValue placeholder="Select a member" />
                </SelectTrigger>
                <SelectContent>
                  {(members ?? []).map((m) => (
                    <SelectItem
                      key={String(m.memberID)}
                      value={String(m.memberID)}
                    >
                      {m.name} (ID: {String(m.memberID)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label>Librarian</Label>
              <Select value={librarianID} onValueChange={setLibrarianID}>
                <SelectTrigger data-ocid="issue.select">
                  <SelectValue placeholder="Select a librarian" />
                </SelectTrigger>
                <SelectContent>
                  {(librarians ?? []).map((l) => (
                    <SelectItem
                      key={String(l.librarianID)}
                      value={String(l.librarianID)}
                    >
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label>Due Date</Label>
              <Input
                data-ocid="issue.input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>

            <Button
              data-ocid="issue.submit_button"
              className="w-full"
              onClick={() => issueMut.mutate()}
              disabled={!canSubmit || issueMut.isPending}
            >
              {issueMut.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <BookPlus className="w-4 h-4 mr-2" />
              )}
              Issue Book
            </Button>
            {issueMut.isError && (
              <p
                className="text-xs text-destructive"
                data-ocid="issue.error_state"
              >
                Failed to issue book. Please try again.
              </p>
            )}
            {issueMut.isSuccess && (
              <p
                className="text-xs text-green-600"
                data-ocid="issue.success_state"
              >
                Book issued successfully!
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
