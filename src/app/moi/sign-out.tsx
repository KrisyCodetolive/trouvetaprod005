"use client";

import { createAuthClient } from "better-auth/react";
import { Button } from "@/components/ui/button";

export function SignOut() {
  return (
    <Button variant="outline" className="w-full" onClick={async () => { await createAuthClient().signOut(); window.location.assign("/"); }}>
      Se déconnecter
    </Button>
  );
}
