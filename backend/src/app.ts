import express, { Request, Response } from "express";
import { sessionConfig } from "./session.js";
import * as mw from "./middleware.js";
const app = express();

app.use(sessionConfig);

app.use(express.json({ limit: "100kb" }));

import { fileURLToPath, pathToFileURL } from "node:url";
import { readdirSync } from "node:fs";
import { join, parse, dirname } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const routesDir = join(__dirname, "Routes");
const routes = readdirSync(routesDir).filter((f) => f.endsWith(".ts"))

for (const file of routes) {
    const fileName = parse(file).name
    const modulePath = join(routesDir, fileName);

    const module = await import(pathToFileURL(modulePath).href);
    const router = module.default;

    app.use(`/api/${fileName}`, router);
    console.log(`Route registered: /${fileName}`);
}

app.get("/", (req: Request, res: Response) => {
    res.send("Server running!")
})

app.use(mw.errorHandler);

export default app;
