export type SurveyRow = {
  $id: string;
  company_id: string;
  title: string;
  description?: string | null;
  category: string;
  status: string;
  start_date: string;
  end_date: string;
  is_anonymous: boolean;
  questions_json: string;
  response_count: number;
  created_by?: string | null;
  created_at: string;
};

export type SurveyResponseRow = {
  $id: string;
  company_id: string;
  survey_id: string;
  user_id: string;
  answers_json: string;
  submitted_at: string;
};

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function parseQuestions(json: string): Array<{ text: string; type: string; options?: string[] }> {
  try { return JSON.parse(json) as Array<{ text: string; type: string; options?: string[] }>; } catch { return []; }
}

export function parseAnswers(json: string): Record<string, any> {
  try { return JSON.parse(json) as Record<string, any>; } catch { return {}; }
}

export function isActive(survey: SurveyRow): boolean {
  const now = new Date();
  return survey.status === "active" && new Date(survey.start_date) <= now && new Date(survey.end_date) >= now;
}
