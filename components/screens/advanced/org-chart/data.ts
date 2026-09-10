export type OrgUserRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  full_name: string | null;
  email: string | null;
  job_title: string | null;
  department_id: string | null;
  reports_to: string | null;
  employment_status: string | null;
  level: number | null;
  join_date: string | null;
};

export type DepartmentRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  name: string;
  head_user_id: string | null;
  color: string | null;
};

export type OrgStat = {
  label: string;
  value: string;
  icon: string;
};

export type ViewMode = "hierarchy" | "list";

export function initialsFromName(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_PALETTE: string[] = [
  "#FF5A1F",
  "#22C55E",
  "#8B5CF6",
  "#3B82F6",
  "#EC4899",
  "#0EA5E9",
  "#F59E0B",
  "#14B8A6",
];

export function colorForUser(id: string): string {
  if (!id) return AVATAR_PALETTE[0];
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_PALETTE[h % AVATAR_PALETTE.length];
}

export function findCeoId(users: OrgUserRow[]): string | null {
  if (!users || users.length === 0) return null;
  const idSet = new Set(users.map((u) => u.$id));
  for (const u of users) {
    if (!u.reports_to || !idSet.has(u.reports_to)) {
      return u.$id;
    }
  }
  const ownerLevelUser = [...users].sort((a, b) => (b.level || 0) - (a.level || 0))[0];
  return ownerLevelUser?.$id || users[0].$id;
}

export function buildDepartmentGroups(
  users: OrgUserRow[],
  departments: DepartmentRow[],
  ceoId: string | null
): { department: DepartmentRow; head: OrgUserRow | null; members: OrgUserRow[] }[] {
  const groups: { department: DepartmentRow; head: OrgUserRow | null; members: OrgUserRow[] }[] = [];
  const userMap = new Map<string, OrgUserRow>();
  users.forEach((u) => userMap.set(u.$id, u));

  for (const dept of departments) {
    const head = dept.head_user_id ? userMap.get(dept.head_user_id) || null : null;
    const members = users.filter(
      (u) =>
        u.department_id === dept.$id &&
        u.$id !== head?.$id &&
        u.$id !== ceoId
    );
    groups.push({ department: dept, head, members });
  }

  const groupedIds = new Set<string>();
  departments.forEach((d) => {
    if (d.head_user_id) groupedIds.add(d.head_user_id);
  });
  users.forEach((u) => {
    if (u.department_id) groupedIds.add(u.$id);
  });

  const unassigned = users.filter((u) => u.$id !== ceoId && !groupedIds.has(u.$id));
  if (unassigned.length > 0) {
    groups.push({
      department: {
        $id: "unassigned",
        $createdAt: "",
        company_id: unassigned[0].company_id,
        name: "Unassigned",
        head_user_id: null,
        color: null,
      },
      head: null,
      members: unassigned,
    });
  }

  return groups;
}

export function computeStats(
  users: OrgUserRow[],
  departments: DepartmentRow[]
): OrgStat[] {
  // Count users who have at least one direct report (i.e., ARE managers)
  const managerIds = new Set(users.filter(u => u.reports_to).map(u => u.reports_to));
  const managerCount = users.filter(u => managerIds.has(u.$id)).length;
  const teamSizes = users.reduce<Record<string, number>>((acc, u) => {
    if (u.reports_to) acc[u.reports_to] = (acc[u.reports_to] || 0) + 1;
    return acc;
  }, {});
  const sizes = Object.values(teamSizes);
  const avgTeam = sizes.length === 0 ? 0 : Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length);

  return [
    { label: "Total Depts", value: String(departments.length), icon: "🏢" },
    { label: "Managers", value: String(managerCount), icon: "👔" },
    { label: "Avg Team", value: String(avgTeam), icon: "👥" },
    { label: "Employees", value: String(users.length), icon: "✨" },
  ];
}
