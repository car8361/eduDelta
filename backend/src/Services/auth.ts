import bcrypt from "bcryptjs";
import db from "../db.js";
import { RowDataPacket} from "mysql2";

export function compareStrings(str1: string, str2: string) : boolean {
    return str1 === str2;
}

export async function hashToPassword(str: string) : Promise<string> {
    return bcrypt.hash(str, 12);
}

export async function findUser(username: string) : Promise<boolean> {
    const [cmd] = await db.execute<RowDataPacket[]>(
        "SELECT * FROM users WHERE username = ?",
            [username]
    )
    if (cmd.length >= 1) {
        return true;
    }
    return false;
}

export async function registerUser(username: string, hashedPassword: string) : Promise<boolean> {
    try {
        await db.execute(
            "INSERT INTO users (username, password) VALUES (?, ?)",
            [username, hashedPassword],
        )
        return true;
    } catch (err: any) {
        if (err.code === "ER_DUP_ENTRY") {
            return false;
        }
        throw err;
    }
}

interface UserIdRow extends RowDataPacket {
    id: number;
}

export async function getIdByUsername(username: string) : Promise<number | null> {
    const [cmd] = await db.execute<UserIdRow[]>(
        "SELECT id FROM users WHERE username = ?",
        [username]
    )
    return cmd[0]?.id ?? null;
}

interface LoginDataRow extends RowDataPacket {
    id: number;
    password: string;
}

export async function getLoginDataByUsername(username: string) : Promise<LoginDataRow | null> {
    const [cmd] = await db.execute<LoginDataRow[]>(
        "SELECT id, password FROM users WHERE username = ?",
        [username]
    )
    return cmd[0] ?? null;
}

export async function safeCompareHash(password: string, passwordHash: string | null) : Promise<boolean> {
    const dummyHash = "$2a$12$bW/L2rjmqHdrhdOJyFEEnuIzNEDh5F0MDZYEdjzNfIMUA6uwtG8xq"
    return bcrypt.compare(password, passwordHash ?? dummyHash);
}