import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  Loader2,
  Users,
} from "lucide-react";
import { useActor } from "../../hooks/useActor";

export default function OverviewSection() {
  const { actor, isFetching } = useActor();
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
  const { data: issued } = useQuery({
    queryKey: ["issued"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCurrentlyIssuedBooks();
    },
    enabled,
  });
  const { data: overdue, isLoading } = useQuery({
    queryKey: ["overdue"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOverdueBooks();
    },
    enabled,
  });

  const stats = [
    {
      label: "Total Books",
      value: books?.length ?? 0,
      icon: <BookOpen className="w-5 h-5" />,
      sub: `${books?.reduce((s, b) => s + Number(b.availableCopies), 0) ?? 0} copies available`,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Total Members",
      value: members?.length ?? 0,
      icon: <Users className="w-5 h-5" />,
      sub: "Registered members",
      color: "text-green-600 bg-green-50",
    },
    {
      label: "Active Issues",
      value: issued?.length ?? 0,
      icon: <BookMarked className="w-5 h-5" />,
      sub: "Books currently issued",
      color: "text-primary bg-primary/10",
    },
    {
      label: "Overdue Books",
      value: overdue?.length ?? 0,
      icon: <AlertTriangle className="w-5 h-5" />,
      sub: "Past due date",
      color: "text-destructive bg-destructive/10",
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold">Library Overview</h2>
        <p className="text-muted-foreground">
          At-a-glance statistics for your library
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2
            className="w-8 h-8 animate-spin text-primary"
            data-ocid="overview.loading_state"
          />
        </div>
      ) : (
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          data-ocid="overview.section"
        >
          {stats.map((s) => (
            <Card
              key={s.label}
              className="shadow-card border-border"
              data-ocid="overview.card"
            >
              <CardContent className="p-6">
                <div className={`inline-flex p-2 rounded-lg mb-3 ${s.color}`}>
                  {s.icon}
                </div>
                <div className="text-3xl font-bold mb-1">{s.value}</div>
                <div className="font-medium text-sm">{s.label}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {s.sub}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="shadow-card border-border">
        <CardContent className="p-6">
          <h3 className="font-display font-semibold text-lg mb-4">
            Quick Facts
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">Total Copies</div>
              <div className="font-semibold">
                {books?.reduce((s, b) => s + Number(b.totalCopies), 0) ?? 0}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Available Copies</div>
              <div className="font-semibold">
                {books?.reduce((s, b) => s + Number(b.availableCopies), 0) ?? 0}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Issue Rate</div>
              <div className="font-semibold">
                {books &&
                books.reduce((s, b) => s + Number(b.totalCopies), 0) > 0
                  ? `${Math.round(((issued?.length ?? 0) / books.reduce((s, b) => s + Number(b.totalCopies), 0)) * 100)}%`
                  : "0%"}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Overdue Rate</div>
              <div className="font-semibold">
                {issued && issued.length > 0
                  ? `${Math.round(((overdue?.length ?? 0) / issued.length) * 100)}%`
                  : "0%"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
