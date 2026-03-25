import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, Library, Loader2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../backend.d";
import { useActor } from "../hooks/useActor";

interface Props {
  onProfileSaved: (profile: UserProfile) => void;
}

export default function RoleSelection({ onProfileSaved }: Props) {
  const { actor } = useActor();
  const [name, setName] = useState("");
  const [selectedRole, setSelectedRole] = useState<
    "librarian" | "member" | null
  >(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !selectedRole || !actor) return;
    setSaving(true);
    try {
      const profile: UserProfile = {
        name: name.trim(),
        role: selectedRole,
        entityID: BigInt(0),
      };
      await actor.saveCallerUserProfile(profile);
      toast.success("Profile saved!");
      onProfileSaved(profile);
    } catch {
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="max-w-lg w-full mx-auto px-6">
        <div className="flex justify-center mb-6">
          <Library className="w-12 h-12 text-primary" />
        </div>
        <h1 className="font-display text-3xl font-bold text-center mb-2">
          Welcome to LibraryMS
        </h1>
        <p className="text-center text-muted-foreground mb-8">
          Tell us who you are to get started
        </p>

        <div className="bg-card border border-border rounded-xl p-8 shadow-card space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name-input">Your Name</Label>
            <Input
              id="name-input"
              data-ocid="role_selection.input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
            />
          </div>

          <div className="space-y-3">
            <Label>Select Your Role</Label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                data-ocid="role_selection.tab"
                onClick={() => setSelectedRole("librarian")}
                className={`p-5 rounded-lg border-2 transition-all text-left ${
                  selectedRole === "librarian"
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background hover:border-primary/50"
                }`}
              >
                <BookOpen
                  className={`w-8 h-8 mb-3 ${
                    selectedRole === "librarian"
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                />
                <div className="font-semibold">Librarian</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Manage books, members, and issues
                </div>
              </button>
              <button
                type="button"
                data-ocid="role_selection.tab"
                onClick={() => setSelectedRole("member")}
                className={`p-5 rounded-lg border-2 transition-all text-left ${
                  selectedRole === "member"
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background hover:border-primary/50"
                }`}
              >
                <Users
                  className={`w-8 h-8 mb-3 ${
                    selectedRole === "member"
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                />
                <div className="font-semibold">Member</div>
                <div className="text-xs text-muted-foreground mt-1">
                  View your issued books and fines
                </div>
              </button>
            </div>
          </div>

          <Button
            data-ocid="role_selection.submit_button"
            onClick={handleSave}
            disabled={!name.trim() || !selectedRole || saving}
            className="w-full"
            size="lg"
          >
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {saving ? "Saving..." : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}
