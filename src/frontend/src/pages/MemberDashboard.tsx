import { Button } from "@/components/ui/button";
import { Library, LogOut, User } from "lucide-react";
import { useState } from "react";
import type { UserProfile } from "../backend.d";
import AccountSection from "../components/AccountSection";
import { useAuth } from "../components/AuthProvider";
import MyIssues from "../components/member/MyIssues";

interface Props {
  profile: UserProfile;
  onProfileChange: (p: UserProfile) => void;
}

export default function MemberDashboard({ profile, onProfileChange }: Props) {
  const { logout } = useAuth();
  const [activeSection, setActiveSection] = useState<"issues" | "account">(
    "issues",
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Library className="w-7 h-7 text-primary" />
            <div>
              <h1 className="font-display font-bold text-xl">LibraryMS</h1>
              <p className="text-xs text-muted-foreground">Member Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right mr-2">
              <div className="text-sm font-medium">{profile.name}</div>
              <div className="text-xs text-muted-foreground">Member</div>
            </div>
            <Button
              data-ocid="member.account.button"
              variant={activeSection === "account" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveSection("account")}
            >
              <User className="w-3 h-3 mr-2" />
              Account
            </Button>
            <Button
              data-ocid="member.logout.button"
              variant="outline"
              size="sm"
              onClick={logout}
            >
              <LogOut className="w-3 h-3 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {activeSection === "account" ? (
          <AccountSection profile={profile} onProfileChange={onProfileChange} />
        ) : (
          <MyIssues profile={profile} />
        )}
      </main>

      <footer className="text-center py-6 text-xs text-muted-foreground">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          className="underline hover:text-foreground"
          target="_blank"
          rel="noreferrer"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
