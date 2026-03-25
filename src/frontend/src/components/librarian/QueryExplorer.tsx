import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Loader2, Search } from "lucide-react";
import { useState } from "react";
import type { Book, Member } from "../../backend.d";
import { useActor } from "../../hooks/useActor";

const timeToDate = (t: bigint): Date => new Date(Number(t / 1_000_000n));
const formatDate = (t: bigint) =>
  timeToDate(t).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function BooksByAuthor() {
  const { actor, isFetching } = useActor();
  const [authorInput, setAuthorInput] = useState("");
  const [author, setAuthor] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["byAuthor", author],
    queryFn: async (): Promise<Book[]> => {
      if (!author || !actor) return [];
      return actor.getBooksByAuthor(author);
    },
    enabled: !!author && !!actor && !isFetching,
  });
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          data-ocid="query.search_input"
          value={authorInput}
          onChange={(e) => setAuthorInput(e.target.value)}
          placeholder="Author name..."
          onKeyDown={(e) => e.key === "Enter" && setAuthor(authorInput)}
        />
        <Button
          data-ocid="query.primary_button"
          onClick={() => setAuthor(authorInput)}
          disabled={!authorInput}
        >
          <Search className="w-4 h-4 mr-1" /> Search
        </Button>
      </div>
      {isLoading && (
        <div
          data-ocid="query.loading_state"
          className="flex justify-center py-8"
        >
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      )}
      {data && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Year</TableHead>
              <TableHead>Available</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-8 text-muted-foreground"
                  data-ocid="query.empty_state"
                >
                  No books found for this author.
                </TableCell>
              </TableRow>
            )}
            {data.map((b, i) => (
              <TableRow
                key={String(b.bookID)}
                data-ocid={`query.item.${i + 1}`}
              >
                <TableCell className="font-mono text-xs">
                  {String(b.bookID)}
                </TableCell>
                <TableCell className="font-medium">{b.title}</TableCell>
                <TableCell>{b.author}</TableCell>
                <TableCell>{String(b.yearOfPublication)}</TableCell>
                <TableCell>
                  {String(b.availableCopies)}/{String(b.totalCopies)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

function MembersByDate() {
  const { actor, isFetching } = useActor();
  const [dateInput, setDateInput] = useState("");
  const [dateTime, setDateTime] = useState<bigint | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["membersByDate", dateTime?.toString()],
    queryFn: async (): Promise<Member[]> => {
      if (dateTime === null || !actor) return [];
      return actor.getMembersJoinedAfter(dateTime);
    },
    enabled: dateTime !== null && !!actor && !isFetching,
  });
  const search = () => {
    if (dateInput)
      setDateTime(BigInt(new Date(dateInput).getTime()) * 1_000_000n);
  };
  return (
    <div className="space-y-4">
      <div className="flex gap-2 items-end">
        <div className="space-y-1">
          <Label>Joined after</Label>
          <Input
            data-ocid="query.input"
            type="date"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
          />
        </div>
        <Button
          data-ocid="query.primary_button"
          onClick={search}
          disabled={!dateInput}
        >
          <Search className="w-4 h-4 mr-1" /> Search
        </Button>
      </div>
      {isLoading && (
        <div
          className="flex justify-center py-8"
          data-ocid="query.loading_state"
        >
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      )}
      {data && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-8 text-muted-foreground"
                  data-ocid="query.empty_state"
                >
                  No members found.
                </TableCell>
              </TableRow>
            )}
            {data.map((m, i) => (
              <TableRow
                key={String(m.memberID)}
                data-ocid={`query.item.${i + 1}`}
              >
                <TableCell className="font-mono text-xs">
                  {String(m.memberID)}
                </TableCell>
                <TableCell>{m.name}</TableCell>
                <TableCell>{m.email}</TableCell>
                <TableCell>{m.phone}</TableCell>
                <TableCell>{formatDate(m.membershipDate)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

function CurrentlyIssued() {
  const { actor, isFetching } = useActor();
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
  const bookMap = new Map(
    (books ?? []).map((b) => [String(b.bookID), b.title]),
  );
  const memberMap = new Map(
    (members ?? []).map((m) => [String(m.memberID), m.name]),
  );
  return isLoading ? (
    <div className="flex justify-center py-8" data-ocid="query.loading_state">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  ) : (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Issue ID</TableHead>
          <TableHead>Book</TableHead>
          <TableHead>Member</TableHead>
          <TableHead>Issue Date</TableHead>
          <TableHead>Due Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {(issued ?? []).length === 0 && (
          <TableRow>
            <TableCell
              colSpan={5}
              className="text-center py-8 text-muted-foreground"
              data-ocid="query.empty_state"
            >
              No books currently issued.
            </TableCell>
          </TableRow>
        )}
        {(issued ?? []).map((r, i) => (
          <TableRow key={String(r.issueID)} data-ocid={`query.item.${i + 1}`}>
            <TableCell className="font-mono text-xs">
              {String(r.issueID)}
            </TableCell>
            <TableCell>
              {bookMap.get(String(r.bookID)) ?? String(r.bookID)}
            </TableCell>
            <TableCell>
              {memberMap.get(String(r.memberID)) ?? String(r.memberID)}
            </TableCell>
            <TableCell>{formatDate(r.issueDate)}</TableCell>
            <TableCell>{formatDate(r.dueDate)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function MostIssuedBook() {
  const { actor, isFetching } = useActor();
  const enabled = !!actor && !isFetching;
  const { data: result, isLoading } = useQuery({
    queryKey: ["mostIssued"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMostIssuedBook();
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
  const bookMap = new Map((books ?? []).map((b) => [String(b.bookID), b]));
  if (isLoading)
    return (
      <div className="flex justify-center py-8" data-ocid="query.loading_state">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  if (!result)
    return (
      <div
        className="text-center py-8 text-muted-foreground"
        data-ocid="query.empty_state"
      >
        No issue data available.
      </div>
    );
  const [bookID, count] = result;
  const book = bookMap.get(String(bookID));
  return (
    <Card className="shadow-card max-w-sm">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <BookOpen className="w-8 h-8 text-primary" />
          <div className="text-sm text-muted-foreground">Most Issued Book</div>
        </div>
        {book ? (
          <>
            <div className="font-display font-bold text-xl mb-1">
              {book.title}
            </div>
            <div className="text-muted-foreground mb-3">{book.author}</div>
            <div className="text-2xl font-bold text-primary">
              {String(count)}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                times issued
              </span>
            </div>
          </>
        ) : (
          <div className="font-mono">
            Book ID: {String(bookID)} — {String(count)} issues
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function IssuesPerMember() {
  const { actor, isFetching } = useActor();
  const enabled = !!actor && !isFetching;
  const { data: counts, isLoading } = useQuery({
    queryKey: ["issueCount"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getIssueCountPerMember();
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
  const memberMap = new Map(
    (members ?? []).map((m) => [String(m.memberID), m.name]),
  );
  return isLoading ? (
    <div className="flex justify-center py-8" data-ocid="query.loading_state">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  ) : (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Member ID</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Total Issues</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {(counts ?? []).length === 0 && (
          <TableRow>
            <TableCell
              colSpan={3}
              className="text-center py-8 text-muted-foreground"
              data-ocid="query.empty_state"
            >
              No issue data.
            </TableCell>
          </TableRow>
        )}
        {(counts ?? []).map(([memberID, count], i) => (
          <TableRow key={String(memberID)} data-ocid={`query.item.${i + 1}`}>
            <TableCell className="font-mono text-xs">
              {String(memberID)}
            </TableCell>
            <TableCell>
              {memberMap.get(String(memberID)) ?? `Member #${memberID}`}
            </TableCell>
            <TableCell className="font-semibold">{String(count)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function MembersNoIssues() {
  const { actor, isFetching } = useActor();
  const enabled = !!actor && !isFetching;
  const { data, isLoading } = useQuery({
    queryKey: ["noIssues"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMembersWithNoIssues();
    },
    enabled,
  });
  return isLoading ? (
    <div className="flex justify-center py-8" data-ocid="query.loading_state">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  ) : (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Joined</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {(data ?? []).length === 0 && (
          <TableRow>
            <TableCell
              colSpan={5}
              className="text-center py-8 text-muted-foreground"
              data-ocid="query.empty_state"
            >
              All members have issued books.
            </TableCell>
          </TableRow>
        )}
        {(data ?? []).map((m, i) => (
          <TableRow key={String(m.memberID)} data-ocid={`query.item.${i + 1}`}>
            <TableCell className="font-mono text-xs">
              {String(m.memberID)}
            </TableCell>
            <TableCell>{m.name}</TableCell>
            <TableCell>{m.email}</TableCell>
            <TableCell>{m.phone}</TableCell>
            <TableCell>{formatDate(m.membershipDate)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function IssueJoinView() {
  const { actor, isFetching } = useActor();
  const enabled = !!actor && !isFetching;
  const { data: allRecords, isLoading } = useQuery({
    queryKey: ["allIssues"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllIssueRecords();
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
  const bookMap = new Map(
    (books ?? []).map((b) => [String(b.bookID), b.title]),
  );
  const memberMap = new Map(
    (members ?? []).map((m) => [String(m.memberID), m.name]),
  );
  return isLoading ? (
    <div className="flex justify-center py-8" data-ocid="query.loading_state">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  ) : (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Issue ID</TableHead>
          <TableHead>Book Title</TableHead>
          <TableHead>Member Name</TableHead>
          <TableHead>Issue Date</TableHead>
          <TableHead>Due Date</TableHead>
          <TableHead>Return Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {(allRecords ?? []).length === 0 && (
          <TableRow>
            <TableCell
              colSpan={6}
              className="text-center py-8 text-muted-foreground"
              data-ocid="query.empty_state"
            >
              No issue records found.
            </TableCell>
          </TableRow>
        )}
        {(allRecords ?? []).map((r, i) => (
          <TableRow key={String(r.issueID)} data-ocid={`query.item.${i + 1}`}>
            <TableCell className="font-mono text-xs">
              {String(r.issueID)}
            </TableCell>
            <TableCell className="font-medium">
              {bookMap.get(String(r.bookID)) ?? String(r.bookID)}
            </TableCell>
            <TableCell>
              {memberMap.get(String(r.memberID)) ?? String(r.memberID)}
            </TableCell>
            <TableCell>{formatDate(r.issueDate)}</TableCell>
            <TableCell>{formatDate(r.dueDate)}</TableCell>
            <TableCell>
              {r.returnDate ? (
                formatDate(r.returnDate)
              ) : (
                <span className="text-muted-foreground italic">
                  Not returned
                </span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function QueryExplorer() {
  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold">Query Explorer</h2>
        <p className="text-muted-foreground">
          Explore your library data with advanced queries
        </p>
      </div>

      <Tabs defaultValue="author" data-ocid="query.tab">
        <TabsList className="flex flex-wrap h-auto gap-1 mb-6">
          <TabsTrigger value="author" data-ocid="query.tab">
            Books by Author
          </TabsTrigger>
          <TabsTrigger value="date" data-ocid="query.tab">
            Members by Date
          </TabsTrigger>
          <TabsTrigger value="issued" data-ocid="query.tab">
            Currently Issued
          </TabsTrigger>
          <TabsTrigger value="most" data-ocid="query.tab">
            Most Issued
          </TabsTrigger>
          <TabsTrigger value="count" data-ocid="query.tab">
            Issues per Member
          </TabsTrigger>
          <TabsTrigger value="noissues" data-ocid="query.tab">
            No Issues
          </TabsTrigger>
          <TabsTrigger value="join" data-ocid="query.tab">
            Issue JOIN View
          </TabsTrigger>
        </TabsList>

        <div className="bg-card border border-border rounded-lg p-6 shadow-card">
          <TabsContent value="author">
            <BooksByAuthor />
          </TabsContent>
          <TabsContent value="date">
            <MembersByDate />
          </TabsContent>
          <TabsContent value="issued">
            <CurrentlyIssued />
          </TabsContent>
          <TabsContent value="most">
            <MostIssuedBook />
          </TabsContent>
          <TabsContent value="count">
            <IssuesPerMember />
          </TabsContent>
          <TabsContent value="noissues">
            <MembersNoIssues />
          </TabsContent>
          <TabsContent value="join">
            <IssueJoinView />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
