import db from "../db.js";
import {ResultSetHeader, RowDataPacket} from "mysql2";
import { canAccessCourse } from "../Utils/coursePermissions.js";
import type { AccessControlParamsSQL } from "../Utils/coursePermissions.js";
import { ApiError } from "../Types/Errors.js";

export async function CreateChapter(courseId : number, title : string) : Promise<number> {
    const [cmd] = await db.execute<ResultSetHeader>(
        "INSERT INTO chapters (course_id, title) VALUES (?, ?)",
        [courseId, title]
    );
    return cmd.insertId;
}

export async function RemoveChapter(chapterId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM chapters WHERE id = ?",
        [chapterId]
    )
    if (cmd.affectedRows > 0) {
        throw new ApiError(404, "Chapter not found")
    }
    return;
}

interface ChapterRows extends RowDataPacket {
    id: number;
    title: string;
}

export async function GetChaptersByCourseId(courseId: number, userId: number) {
    const [cmd] = await db.execute<AccessControlParamsSQL[]>(
        `SELECT c.visibility, cc.role AS ccRole, u.role AS uRole, cm.role AS cmRole
            FROM courses c 
            LEFT JOIN class_courses clc ON c.id = clc.course_id
            LEFT JOIN class_members cm ON cm.class_id = clc.class_id AND cm.user_id = ?
            LEFT JOIN course_collaborators cc ON c.id = cc.course_id AND cc.user_id = ?
            LEFT JOIN users u ON u.id = ? 
            WHERE c.id = ?
            LIMIT 1
            `,
        [userId, userId, userId, courseId]
    );

    const courseData = cmd[0];

    if (!courseData || !canAccessCourse(courseData)) {
        throw new ApiError(403, "You don't have permissions")
    }

    const [chapters] = await db.execute<ChapterRows[]>(
        "SELECT id, title FROM chapters WHERE course_id = ? ORDER BY position ASC",
        [courseId]
    );

    return chapters;
}

interface ChapterBlock {
    type: string;
    [key: string]: any;
}

interface Chapter {
    id: number;
    title: string;
    course_id: number;
    position: number;
    created_at: string;
    content: ChapterBlock[];
}

type GetChapterByIdRow = Chapter &  AccessControlParamsSQL;

export async function GetChapterById(chapterId: number, userId: number) {
    const [cmd] = await db.execute<GetChapterByIdRow[]>(
        `SELECT
             ch.id,
             ch.title,
             ch.course_id,
             ch.position,
             ch.created_at,
             ch.content,
             c.visibility,
             cc.role AS ccRole,
             u.role AS uRole,
             cm.role as cmRole
            FROM chapters ch 
            JOIN courses c ON ch.course_id = c.id 
            LEFT JOIN class_courses clc ON clc.course_id = c.id
            LEFT JOIN class_members cm ON cm.class_id = clc.class_id AND cm.user_id = ?
            LEFT JOIN course_collaborators cc ON c.id = cc.course_id AND cc.user_id = ?
            LEFT JOIN users u ON u.id = ?
            WHERE ch.id = ? LIMIT 1`,
        [userId, userId, userId, chapterId]
    );

    const chapterRow = cmd[0];

    if (!chapterRow || !canAccessCourse(chapterRow)) {
        throw new ApiError(403, "You don't have permissions")
    }
    const { ccRole, uRole, cmRole, visibility, ...chapterData } = chapterRow;
    return chapterData;
}

export async function UpdateChapter(chapterId : number, title : string, content: string) {
    const contentJson = JSON.stringify(content);
    const [cmd] = await db.execute<ResultSetHeader>(
        "UPDATE chapters SET title = ?, content = ? WHERE id = ?",
        [title, contentJson, chapterId]
    );
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "Chapter not found");
    }
    return;
}