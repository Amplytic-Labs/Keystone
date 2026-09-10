export type OffboardingCase = {
  $id: string;
  company_id: string;
  user_id: string;
  initiated_by: string;
  reason: string;
  last_working_date: string;
  status: string;
  current_step: string;
  exit_interview_at?: string | null;
  exit_interview_with?: string | null;
  completed_at?: string | null;
  created_at: string;
};

export type OffboardingAsset = {
  $id: string;
  company_id: string;
  case_id: string;
  asset_name: string;
  is_returned: boolean;
  notes?: string | null;
  returned_at?: string | null;
  created_at: string;
};

export const PIPELINE_STEPS: Array<{ id: string; title: string; order: number }> = [
  { id: "initiated", title: "Offboarding Initiated", order: 1 },
  { id: "assets", title: "Asset Return", order: 2 },
  { id: "exit_interview", title: "Exit Interview", order: 3 },
  { id: "knowledge_transfer", title: "Knowledge Transfer", order: 4 },
  { id: "final_pay", title: "Final Payroll", order: 5 },
  { id: "complete", title: "Offboarding Complete", order: 6 },
];

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function daysUntil(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
}

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function stepStatus(currentStep: string, stepId: string): "completed" | "current" | "pending" {
  const currentOrder = PIPELINE_STEPS.find((s) => s.id === currentStep)?.order || 0;
  const stepOrder = PIPELINE_STEPS.find((s) => s.id === stepId)?.order || 0;
  if (stepOrder < currentOrder) return "completed";
  if (stepOrder === currentOrder) return "current";
  return "pending";
}
