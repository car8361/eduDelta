import db from "../db.js";
import {QueryError, ResultSetHeader, RowDataPacket} from "mysql2";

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
    return cmd.affectedRows > 0;
}

interface ChapterRows extends RowDataPacket {
    id: number;
    title: string;
}

export async function GetChaptersByCourseId(courseId: number) {
    const [cmd] = await db.execute<ChapterRows[]>(
        "SELECT id, title FROM chapters WHERE course_id = ?",
        [courseId]
    );
    return cmd;
}

interface ChapterBlock {
    type: string;
    [key: string]: any;
}

interface ChapterRow extends RowDataPacket {
    id: number;
    course_id: number;
    title: string;
    position: number;
    created_at: string;
    content: ChapterBlock[];
}

export async function GetChapterById(chapterId: number) {
    const [cmd] = await db.execute<ChapterRow[]>(
        "SELECT id, course_id, title, position, created_at, content FROM chapters WHERE id = ? LIMIT 1",
        [chapterId]
    );
    return cmd[0];
}

export async function UpdateChapter(chapterId : number, title : string, content: string) {
    const contentJson = JSON.stringify(content);
    const [cmd] = await db.execute<ResultSetHeader>(
        "UPDATE chapters SET title = ?, content = ? WHERE id = ?",
        [title, contentJson, chapterId]
    );
    return cmd.affectedRows > 0;
}