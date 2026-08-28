import { pinoHttp, Options } from "pino-http";
import config from "./config.js";

const loggerOptions: Options = {
    transport: config.PRODUCTION !== true
        ? { target: "pino-pretty", options: { colorize: true, translateTime: "SYS:HH:MM:ss" } }
        : undefined,

    redact: ["req.headers.authorization", "req.body.password", "req.body.confirmPassword"],

    customLogLevel: (req, res, err) => {
        if (res.statusCode >= 500 || err) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
    }
} satisfies Options;

export const httpLogger = pinoHttp(loggerOptions);