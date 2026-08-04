import db from "../db.js";
import {QueryError} from "mysql2";

export async function CreateCourse(creatorId: number, title: string, description: string) : Promise<{ok: boolean, message: string}> {
    try {
        await db.execute(
            "INSERT INTO courses (creator_id, title, description) VALUES (?, ?, ?)",
            [creatorId, title, description]
        )
        return {ok: true, message: "Course created successfully."};
    } catch (err) {
        const error = err as QueryError;

        if (error.code == "ER_NO_REFERENCED_ROW_2") {
            return {ok: false, message: "Creator does not exist"}; // potřeba přidat foreign key
        }

        console.error("Unexpected DB error:", error);
        return {ok: false, message: "Internal server error"};
    }
}