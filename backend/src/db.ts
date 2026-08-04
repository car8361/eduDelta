import mysql from "mysql2/promise";
import config from "./config.js"

export const poolInfo = {
    host: config.DB_HOST,
    user: config.DB_USER,
    database: config.DB_DATABASE,
    port: config.DB_PORT,
    password: config.DB_PASSWORD,
}

const pool = mysql.createPool({
    ...poolInfo,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
})

try {
    const conn = await pool.getConnection()
    conn.release()
} catch (err) {
    console.error(err)
    throw new Error("Database connection error")
}

export default pool;