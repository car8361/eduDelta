import db, {withTransaction} from "../db.js";
import {ResultSetHeader, RowDataPacket} from "mysql2";
import {ApiError} from "../Types/Errors.js";
import type { userRole } from "../Types/userTypes.js";

type reportStatus = 'pending' | 'dismissed' | 'resolved';

interface userInfoRow extends RowDataPacket {
    id: number;
    username: string;
    role: userRole;
    created_at: string;
}

export async function findByUsername(username?: string, role?: userRole) {
    let sql = "SELECT id, username, role, created_at FROM users"
    const params = [];
    if (username) {
        sql += " WHERE username LIKE ?";
        params.push(`%${username}%`);
        if (role) {
            sql += " AND role = ?"
            params.push(role);
        }
    } else if (role) {
        sql += " WHERE role = ?"
        params.push(role);
    }
    const [cmd] = await db.execute<userInfoRow[]>(sql, params);
    return cmd;
}

const userRoles = ['student', 'teacher', 'admin', 'superadmin'];

const roleHierarchy: Record<userRole, number> = {
    student: 0,
    teacher: 1,
    admin: 2,
    superadmin: 3,
};

interface UserInfoRow extends RowDataPacket {
    id: number;
    role: userRole;
}

export async function deleteUser(adminId: number, userId: number) {
    if (adminId === userId) {
        throw new ApiError(400, "Use the users endpoint for this action");
    }
    return withTransaction(async (conn) => {
        const [rows] = await conn.execute<UserInfoRow[]>(
            "SELECT id, role FROM users WHERE id IN (?, ?) FOR UPDATE",
            [adminId, userId]
        );
        const adminRow = rows.find(r => r.id === adminId);
        const userRow = rows.find(r => r.id === userId);
        if (!adminRow || !userRow) {
            throw new ApiError(404, "User not found");
        }
        if (roleHierarchy[adminRow.role] <= roleHierarchy[userRow.role]) {
            throw new ApiError(403, "Insufficient permissions");
        }
        const [cmd2] = await conn.execute<ResultSetHeader>(
            "DELETE FROM users WHERE id = ?",
            [userId]
        );
        if (cmd2.affectedRows === 0) {
            throw new ApiError(404, "User not found");
        }
    });
}

export async function getCourses(title?: string) {
    let sql = "SELECT * FROM courses"
    const params = [];
    if (title) {
        sql += " WHERE title LIKE ?";
        params.push(`%${title}%`);
    }
    const [courses] = await db.execute<RowDataPacket[]>(
        "SELECT FROM courses WHERE title LIKE ?",
        [`%${title}%`]
    );
    return courses;
}

export async function deleteCourse(courseId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM courses WHERE id = ?",
        [courseId]
    );
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "Course not found");
    }
    return;
}

interface reportsRow extends RowDataPacket {
    id: number;
    status: reportStatus;
    created_at: string;
}

export async function getReports(status: reportStatus = 'pending') {
    const [cmd] = await db.execute<reportsRow[]>(
        "SELECT id, status, created_at FROM reports WHERE status = ? ORDER BY created_at ASC",
        [status]
    );
    return cmd;
}

interface reportRow extends RowDataPacket {
    id: number;
    reporter_id: number;
    target_type: 'user' | 'course';
    target_id: number;
    reason: 'spam' | 'innapropriate' | 'other';
    description: string;
    status: reportStatus;
    created_at: string;
}

export async function getReportDetails(reportId: number) {
    const [cmd] = await db.execute<reportRow[]>(
        "SELECT id, reporter_id, target_type, target_id, reason, description, status, created_at FROM reports WHERE status = ? ORDER BY created_at ASC",
        [reportId]
    );
    return cmd;
}

export async function updateReport(reportId: number, status: reportStatus = 'pending', note: string) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "UPDATE reports SET status = ?, note = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [status, note, reportId]
    );
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "Report not found");
    }
    return;
}
