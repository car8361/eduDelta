import bcrypt from "bcryptjs";
import {getLoginDataByUsername, safeCompareHash} from "../Services/auth.js";

export async function authenticateUser(username: string, password: string) {
    const loginData = await getLoginDataByUsername(username);

    const isValid = await safeCompareHash(password, loginData?.password ?? null);

    if (!isValid || !loginData) {
        return null;
    }

    return loginData.id;
}