"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { SessionForm } from "@/components/admin/programs/SessionForm";

export default function TrainerCreateSessionPage({
  params,
}: {
  params: Promise<{ programId: string }>;
}) {
  const { programId } = use(params);
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => router.push(`/trainer/programs/view/${programId}`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Program
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold mb-2">Add New Session</h1>
        <p className="text-muted-foreground">
          Create a new workout session for this program
        </p>
      </div>

      <SessionForm programId={programId} mode="create" isTrainer={true} />
    </div>
  );
}