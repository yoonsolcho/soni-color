import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes
  app.get("/api/search", async (req, res) => {
    const { q } = req.query;
    if (!q) return res.json({ results: [] });

    try {
      // Use a broader search by adding country=KR for Korean users if needed, 
      // but let's keep it general first and just proxy to avoid CORS
      const itunesUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(q as string)}&media=music&limit=20`;
      const response = await fetch(itunesUrl);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("iTunes Proxy Error:", error);
      res.status(500).json({ error: "Failed to fetch from iTunes" });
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
