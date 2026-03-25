import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, RefreshCw, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../backend.d";
import { useActor } from "../hooks/useActor";

interface Props {
  profile: UserProfile;
  onProfileChange: (p: UserProfile) => void;
}

export default function AccountSection({ profile, onProfileChange }: Props) {
  const { actor } = useActor();
  const [saving, setSaving] = useState(false);

  const currentRole = profile.role;
  const newRole = currentRole === "librarian" ? "member" : "librarian";
  const newRoleLabel = newRole.charAt(0).toUpperCase() + newRole.slice(1);
  const currentRoleLabel =
    currentRole.charAt(0).toUpperCase() + currentRole.slice(1);

  const handleSwitch = async () => {
    if (!actor) return;
    setSaving(true);
    try {
      const updated: UserProfile = { ...profile, role: newRole };
      await actor.saveCallerUserProfile(updated);
      onProfileChange(updated);
      toast.success(`Role switched to ${newRoleLabel}`);
    } catch {
      toast.error("Failed to switch role. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl">
      <h2 className="font-display text-2xl font-bold mb-6">Account</h2>

      <Card data-ocid="account.card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-2xl font-bold text-primary">
                {profile.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <div className="text-xl font-semibold">{profile.name}</div>
              <div className="text-sm text-muted-foreground mt-1">
                Library Member ID: #{String(profile.entityID)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border border-border rounded-lg p-4">
            <div>
              <div className="text-sm text-muted-foreground mb-1">
                Current Role
              </div>
              <Badge
                variant={currentRole === "librarian" ? "default" : "secondary"}
                className="text-sm px-3 py-1"
                data-ocid="account.role.toggle"
              >
                {currentRoleLabel}
              </Badge>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  data-ocid="account.open_modal_button"
                  variant="outline"
                  disabled={saving}
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Update Role
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent data-ocid="account.dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle>Switch Role</AlertDialogTitle>
                  <AlertDialogDescription>
                    You are currently a <strong>{currentRoleLabel}</strong>.
                    Switch to <strong>{newRoleLabel}</strong>? This will reload
                    your dashboard.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-ocid="account.cancel_button">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    data-ocid="account.confirm_button"
                    onClick={handleSwitch}
                  >
                    Switch to {newRoleLabel}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
