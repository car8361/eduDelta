import db from "../db.js";
import {targetType, reasonType} from "../Types/reportTypes.js";
import {ResultSetHeader, QueryError} from "mysql2";
import {ApiError} from "../Types/Errors.js";

export async function createReport(reporterId: number, targetType: targetType, targetId: number, reason: reasonType, description: string) {
    try {
        const [cmd] = await db.execute<ResultSetHeader>(
            "INSERT INTO reports VALUES (reporter_id, target_type, target_id, reason, description) VALUES (?, ?, ?, ?, ?)",
            [reporterId, targetType, targetId, reason, description]
        );
        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;

        if (error.code === "ER_DUP_ENTRY") {
            throw new ApiError(409, "Target already reported");
        }

        throw err;
    }
}