import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { generateRouter } from "./routes/generate.js";
import { ttsRouter } from "./routes/tts.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8787;

const app = express();
app.use(express.json({ limit: "100kb" }));

app.use("/api", generateRouter);
app.use("/api", ttsRouter);

const clientDist = path.join(__dirname, "..", "dist", "client");
if (process.env.NODE_ENV === "production") {
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Hook Music API listening on http://localhost:${PORT}`);
});
