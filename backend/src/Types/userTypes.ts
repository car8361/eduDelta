export const userRoles = ['student', 'teacher', 'admin', 'superadmin'] as const;

export type courseVisibility = "public" | "teacher_only" | "private";
export type courseRole = "owner" | "editor" | "tester";
export type userRole = typeof userRoles[number];