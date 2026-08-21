import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  const dataPath = path.join(process.cwd(), "src/data/initialSchedule.json");

  // API to get schedule
  app.get("/api/schedule", async (req, res) => {
    try {
      const data = await fs.readFile(dataPath, "utf-8");
      res.json(JSON.parse(data));
    } catch (error) {
      console.error("Error reading schedule:", error);
      res.status(500).json({ error: "Failed to read schedule" });
    }
  });

  // API to save schedule
  app.post("/api/schedule", async (req, res) => {
    try {
      const { schedule } = req.body;
      if (!schedule) {
        res.status(400).json({ error: "No schedule provided" });
        return;
      }
      
      const existingData = JSON.parse(await fs.readFile(dataPath, "utf-8"));
      existingData.schedule = schedule;
      
      await fs.writeFile(dataPath, JSON.stringify(existingData, null, 2), "utf-8");
      // Also update the root one just in case
      await fs.writeFile(path.join(process.cwd(), "initial_schedule.json"), JSON.stringify(existingData, null, 2), "utf-8");
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error saving schedule:", error);
      res.status(500).json({ error: "Failed to save schedule" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
