// src/app/(admin)/admin/programs/[programId]/sessions/edit/[sessionId]/page.tsx
"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { SessionForm } from "@/components/admin/programs/SessionForm";

export default function EditSessionPage({
  params,
}: {
  params: Promise<{ programId: string; sessionId: string }>;
}) {
  const { programId, sessionId } = use(params);
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => router.push(`/admin/programs/view/${programId}`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Program
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold mb-2">Edit Session</h1>
        <p className="text-muted-foreground">
          Update the session details and video
        </p>
      </div>

      <SessionForm programId={programId} sessionId={sessionId} mode="edit" />
    </div>
  );
}
