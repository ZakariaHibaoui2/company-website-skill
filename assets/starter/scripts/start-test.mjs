/*
  Starts the built site on a separate database (data/test), filled with demo staff and requests, so tests never touch real ones.
    npm run build && npm run start:test                  (--port 3200 to change, --fresh to start from an empty test database)
*/
import { spawn } from "node:child_process";
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
if (process.argv.includes("--fresh")) fs.rmSync("data/test", { recursive: true, force: true });
const port = arg("port", "3100");
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", port], { stdio: "inherit", env: { ...process.env, SITE_DEMO: "1", SITE_DB: "data/test/site.db", SITE_URL: process.env.SITE_URL ?? `http://localhost:${port}` } });
child.on("exit", (code) => process.exit(code ?? 0));
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => child.kill(s));
