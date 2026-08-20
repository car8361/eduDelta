import mysql, {PoolConnection} from "mysql2/promise";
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

export async function withTransaction<T>(
    callback: (conn: PoolConnection) => Promise<T>
) : Promise<T> {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const result = await callback(conn);
        await conn.commit();
        return result;
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

export default pool;