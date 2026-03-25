import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { BookOpen, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { UserProfile } from "./backend.d";
import { AuthProvider, useAuth } from "./components/AuthProvider";
import { useActor } from "./hooks/useActor";
import LibrarianDashboard from "./pages/LibrarianDashboard";
import MemberDashboard from "./pages/MemberDashboard";
import RoleSelection from "./pages/RoleSelection";

function LoginScreen() {
  const { login, isLoading } = useAuth();
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="max-w-md w-full mx-auto text-center px-6">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
            <BookOpen className="w-10 h-10 text-primary" />
          </div>
        </div>
        <h1 className="font-display text-4xl font-bold text-foreground mb-2">
          LibraryMS
        </h1>
        <p className="text-muted-foreground mb-8 text-lg">
          Your complete library management solution
        </p>
        <div className="bg-card border border-border rounded-xl p-8 shadow-card">
          <h2 className="font-display text-xl font-semibold mb-2">
            Welcome Back
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Sign in securely with Internet Identity to access the library
            system.
          </p>
          <Button
            data-ocid="login.primary_button"
            onClick={login}
            disabled={isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <BookOpen className="mr-2 h-4 w-4" />
            )}
            {isLoading ? "Connecting..." : "Sign In with Internet Identity"}
          </Button>
        </div>
        <p className="mt-8 text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="underline hover:text-foreground"
            target="_blank"
            rel="noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}

function AppInner() {
  const { isAuthenticated, isLoading } = useAuth();
  const { actor, isFetching } = useActor();
  const [profile, setProfile] = useState<UserProfile | null | undefined>(
    undefined,
  );
  const [profileLoading, setProfileLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !actor || isFetching) {
      if (!isAuthenticated) setProfile(undefined);
      return;
    }
    setProfileLoading(true);
    actor
      .getCallerUserProfile()
      .then((p) => setProfile(p))
      .catch(() => setProfile(null))
      .finally(() => setProfileLoading(false));
  }, [isAuthenticated, actor, isFetching]);

  if (isLoading || profileLoading || (isAuthenticated && isFetching)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  if (profile === undefined || profile === null) {
    return <RoleSelection onProfileSaved={(p) => setProfile(p)} />;
  }

  if (profile.role === "librarian") {
    return (
      <LibrarianDashboard
        profile={profile}
        onProfileChange={(p) => setProfile(p)}
      />
    );
  }

  return (
    <MemberDashboard profile={profile} onProfileChange={(p) => setProfile(p)} />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
      <Toaster richColors position="top-right" />
    </AuthProvider>
  );
}
