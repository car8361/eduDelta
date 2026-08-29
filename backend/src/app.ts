import express, { Request, Response } from "express";
import { httpLogger } from "./pino.js";
import { sessionConfig } from "./session.js";
import { globalLimiter } from "./rateLimit.js";
import * as mw from "./middleware.js";
import helmet from "helmet";
const app = express();

//při deployi zbývá:
/*
automatické zálohování databáze
nastavení cors
nastavení proxy (kvůli loggeru a rate limiteru)
*/
app.use(sessionConfig);
app.use(httpLogger);
app.use(express.json({ limit: "100kb" }));
app.use(globalLimiter);
app.use(helmet({
    contentSecurityPolicy: false, //kvůli admin html
    })
);

import { fileURLToPath, pathToFileURL } from "node:url";
import { readdirSync } from "node:fs";
import { join, parse, dirname } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const apiRoutesDir = join(__dirname, "Routes/api", "/api");
const apiRoutes = readdirSync(apiRoutesDir).filter((f) => (f.endsWith(".ts") || f.endsWith("js")) && !f.endsWith(".d.ts"))

await loadRoutes(apiRoutesDir, apiRoutes);

const viewsRoutesDir = join(__dirname, "Routes/views");
const viewsRoutes = readdirSync(viewsRoutesDir).filter((f) => (f.endsWith(".ts") || f.endsWith("js")) && !f.endsWith(".d.ts"))

await loadRoutes(viewsRoutesDir, viewsRoutes);

async function loadRoutes( routesDir: string, routes: string[], prefix: string = "" ) {
    for (const file of routes) {
        const fileName = parse(file).name;
        const modulePath = join(routesDir, fileName);

        const module = await import(pathToFileURL(modulePath).href);
        const router = module.default;

        app.use(`${prefix}/${fileName}`, router);
        console.log(`Route registered: /${fileName}`);
    }
}

app.get("/", (req: Request, res: Response) => {
    res.send("Server running!")
})

app.use(mw.errorHandler);

export default app;
