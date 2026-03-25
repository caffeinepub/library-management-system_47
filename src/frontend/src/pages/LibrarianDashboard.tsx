import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  BookOpen,
  BookPlus,
  LayoutDashboard,
  Library,
  LogOut,
  RotateCcw,
  Search,
  User,
  UserCog,
  Users,
} from "lucide-react";
import { useState } from "react";
import type { UserProfile } from "../backend.d";
import AccountSection from "../components/AccountSection";
import { useAuth } from "../components/AuthProvider";
import BooksSection from "../components/librarian/BooksSection";
import IssueBookSection from "../components/librarian/IssueBookSection";
import LibrariansSection from "../components/librarian/LibrariansSection";
import MembersSection from "../components/librarian/MembersSection";
import OverdueFinesSection from "../components/librarian/OverdueFinesSection";
import OverviewSection from "../components/librarian/OverviewSection";
import QueryExplorer from "../components/librarian/QueryExplorer";
import ReturnBookSection from "../components/librarian/ReturnBookSection";

type NavItem =
  | "overview"
  | "books"
  | "members"
  | "librarians"
  | "issue"
  | "return"
  | "fines"
  | "query"
  | "account";

const navItems: { id: NavItem; label: string; icon: React.ReactNode }[] = [
  {
    id: "overview",
    label: "Overview",
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
  { id: "books", label: "Books", icon: <BookOpen className="w-4 h-4" /> },
  { id: "members", label: "Members", icon: <Users className="w-4 h-4" /> },
  {
    id: "librarians",
    label: "Librarians",
    icon: <UserCog className="w-4 h-4" />,
  },
  { id: "issue", label: "Issue Book", icon: <BookPlus className="w-4 h-4" /> },
  {
    id: "return",
    label: "Return Book",
    icon: <RotateCcw className="w-4 h-4" />,
  },
  {
    id: "fines",
    label: "Overdue & Fines",
    icon: <AlertTriangle className="w-4 h-4" />,
  },
  {
    id: "query",
    label: "Query Explorer",
    icon: <Search className="w-4 h-4" />,
  },
  {
    id: "account",
    label: "Account",
    icon: <User className="w-4 h-4" />,
  },
];

interface Props {
  profile: UserProfile;
  onProfileChange: (p: UserProfile) => void;
}

export default function LibrarianDashboard({
  profile,
  onProfileChange,
}: Props) {
  const [activeNav, setActiveNav] = useState<NavItem>("overview");
  const { logout } = useAuth();

  const renderSection = () => {
    switch (activeNav) {
      case "overview":
        return <OverviewSection />;
      case "books":
        return <BooksSection />;
      case "members":
        return <MembersSection />;
      case "librarians":
        return <LibrariansSection />;
      case "issue":
        return <IssueBookSection />;
      case "return":
        return <ReturnBookSection />;
      case "fines":
        return <OverdueFinesSection />;
      case "query":
        return <QueryExplorer />;
      case "account":
        return (
          <AccountSection profile={profile} onProfileChange={onProfileChange} />
        );
      default:
        return <OverviewSection />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 flex flex-col bg-sidebar border-r border-sidebar-border">
        <div className="p-5 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <Library className="w-7 h-7 text-sidebar-primary" />
            <div>
              <div className="font-display font-bold text-sidebar-foreground text-lg leading-tight">
                LibraryMS
              </div>
              <div className="text-xs text-sidebar-foreground/60">
                Management System
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              data-ocid={`nav.${item.id}.link`}
              onClick={() => setActiveNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                activeNav === item.id
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-sidebar-primary/20 flex items-center justify-center">
              <span className="text-xs font-bold text-sidebar-primary">
                {profile.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-sidebar-foreground truncate">
                {profile.name}
              </div>
              <div className="text-xs text-sidebar-foreground/50 capitalize">
                {profile.role}
              </div>
            </div>
          </div>
          <Button
            data-ocid="nav.logout.button"
            variant="outline"
            size="sm"
            className="w-full text-sidebar-foreground border-sidebar-border hover:bg-sidebar-accent"
            onClick={logout}
          >
            <LogOut className="w-3 h-3 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">{renderSection()}</main>
    </div>
  );
}
