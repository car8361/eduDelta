import db from "../db.js";
import {QueryError, ResultSetHeader, RowDataPacket} from "mysql2";

interface IdDataPacket extends RowDataPacket {
    id: number;
}

export async function chapterExistsById(id: number): Promise<boolean> {
    const [cmd] = await db.execute<IdDataPacket[]>(
        "SELECT 1 FROM chapters WHERE id = ? LIMIT 1",
        [id]
    )
    return cmd.length > 0
}

export async function createChapter(courseId : number, title : string) : Promise<number> {
    try {
        const [cmd] = await db.execute<ResultSetHeader>(
            "INSERT INTO chapters (course_id, title) VALUES (?, ?)",
            [courseId, title]
        );

        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;
        console.error("Unexpected error creating chapter: ", error.message);
        throw err;
    }
}