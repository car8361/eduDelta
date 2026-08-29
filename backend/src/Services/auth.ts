import bcrypt from "bcryptjs";
import db from "../db.js";
import config from "../config.js";
import {ResultSetHeader, RowDataPacket} from "mysql2";
import crypto from "crypto";
import { ApiError } from "../Types/Errors.js";

const masterKey = Buffer.from(config.MASTER_KEY, "hex")

export async function registerUser(username: string, password: string) {
    try {
        const hashedPassword = await bcrypt.hash(password, 12);
        const encryptionKey = crypto.randomBytes(32);
        const encryptedKey = encryptKey(encryptionKey, masterKey)
        const [cmd] = await db.execute<ResultSetHeader>(
            "INSERT INTO users (username, password, encryption_key) VALUES (?, ?, ?)",
            [username, hashedPassword, encryptedKey],
        )
        return cmd.insertId;
    } catch (err: any) {
        if (err.code === "ER_DUP_ENTRY") {
            throw new ApiError(409, "Username already exists");
        }
        throw err;
    }
}

function encryptKey(dekBuffer: Buffer, masterKey: Buffer): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", masterKey, iv);
    const encrypted = Buffer.concat([cipher.update(dekBuffer), cipher.final()]);
    const tag = cipher.getAuthTag();

    return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export async function isUsernameFree(username: string) {
    const [cmd] = await db.execute<RowDataPacket[]>(
        "SELECT id FROM users WHERE username = ?",
        [username]
    );
    return cmd.length === 0;
}

interface LoginDataRow extends RowDataPacket {
    id: number;
    password: string;
}

export async function authenticateUser(username: string, password: string) {
    const loginData = await getLoginDataByUsername(username);

    const isValid = await safeCompareHash(password, loginData?.password ?? null);

    if (!isValid || !loginData) {
        throw new ApiError(401, "Invalid login data.");
    }

    return loginData.id;
}

async function getLoginDataByUsername(username: string) {
    const [cmd] = await db.execute<LoginDataRow[]>(
        "SELECT id, password FROM users WHERE username = ?",
        [username]
    )
    return cmd[0] ?? null;
}

async function safeCompareHash(password: string, passwordHash: string | null) : Promise<boolean> {
    const dummyHash = "$2a$12$bW/L2rjmqHdrhdOJyFEEnuIzNEDh5F0MDZYEdjzNfIMUA6uwtG8xq"
    return bcrypt.compare(password, passwordHash ?? dummyHash);
}