import session from "express-session";
import config from "./config.js";
import { poolInfo } from "./db.js";
import MySQLStore from "express-mysql-session";

const MySQLStoreSession = MySQLStore(session);
const sessionStore = new MySQLStoreSession(poolInfo);

export const sessionConfig = session({
    name: config.SS_NAME,
    secret: config.SS_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
        secure: config.PRODUCTION,
        maxAge: 1000 * 60 * 60 * 24 * 30,
        httpOnly: true,
        sameSite: "lax"
    },
})