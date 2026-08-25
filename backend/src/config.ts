import dotenv from "dotenv";
dotenv.config();

import { z } from "zod";

const envSchema = z.object({
    PRODUCTION: z.enum(["true", "false"]).transform((val) => val == "true" ? true : false),

    DB_HOST: z.string(),
    DB_USER: z.string(),
    DB_DATABASE: z.string(),
    DB_PORT: z.coerce.number(),
    DB_PASSWORD: z.string(),

    SS_NAME: z.string(),
    SS_SECRET: z.string(),

    MASTER_KEY: z.string(),
})

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error(z.treeifyError(parsed.error));
    process.exit(1);
}

export default parsed.data;