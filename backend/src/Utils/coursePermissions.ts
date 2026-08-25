import {RowDataPacket} from "mysql2";

interface AccessControlParams {
    visibility: "public" | "teacher_only" | "private";
    ccRole: "owner" | "editor" | "tester" | null;
    uRole: "student" | "teacher" | "admin" | "superadmin" | null;
    cmRole: "student" | "teacher" | null;
}

export interface AccessControlParamsSQL extends RowDataPacket {
    visibility: "public" | "teacher_only" | "private";
    ccRole: "owner" | "editor" | "tester" | null;
    uRole: "student" | "teacher" | "admin" | "superadmin" | null;
    cmRole: "student" | "teacher" | null;
}

export function canAccessCourse(data: AccessControlParams | undefined): boolean {
    if (!data) return false;

    const { visibility, ccRole, uRole, cmRole } = data;
    const hasSuperPerms = uRole === "admin" || uRole === "superadmin" || Boolean(ccRole);
    const hasPerms = uRole === "teacher" || hasSuperPerms || Boolean(cmRole);

    if (visibility === "teacher_only") return hasPerms;
    if (visibility === "private") return hasSuperPerms;

    return true;
}