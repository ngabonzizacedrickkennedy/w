// src/app/(admin)/admin/programs/edit/[id]/page.tsx
"use client";

import { use } from "react";
import { ProgramForm } from "@/components/admin/programs/ProgramForm";

export default function EditProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  return <ProgramForm mode="edit" programId={id} />;
}
