import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "AgroLink Backend is running" });
  });

  // Example Regional Price Intelligence Endpoint (Mock for now, could be AI-powered)
  app.get("/api/regional-intelligence", (req, res) => {
    const crop = (req.query.crop as string) || "Maize";
    
    // Vary prices slightly based on crop for visual feedback
    const basePrice = crop === 'Matooke' ? 15000 : crop === 'Coffee' ? 8000 : crop === 'Simsim' ? 4000 : 1200;

    const data = {
      regions: [
        { name: "Central", produce: crop, avgPrice: basePrice, trend: "up" },
        { name: "Eastern", produce: crop, avgPrice: basePrice * 0.85, trend: "stable" },
        { name: "Western", produce: crop, avgPrice: basePrice * 1.2, trend: "down" },
        { name: "Northern", produce: crop, avgPrice: basePrice * 0.9, trend: "up" },
      ],
      opportunities: [
        { from: "Eastern", to: "Central", delta: Math.floor(basePrice * 0.15), recommendation: `Move ${crop} to Kampala for higher profit.` }
      ],
      priceHistory: [
        { month: 'Jan', price: basePrice * 0.8 },
        { month: 'Feb', price: basePrice * 0.85 },
        { month: 'Mar', price: basePrice * 0.82 },
        { month: 'Apr', price: basePrice * 0.95 },
        { month: 'May', price: basePrice },
        { month: 'Jun', price: basePrice * 0.92 },
      ]
    };
    res.json(data);
  });

  // Synthflow Webhook Callback - Initial Call
  app.post("/api/synthflow-webhook", (req, res) => {
    console.log("Synthflow Call Webhook Received:", req.body);
    res.status(200).json({ status: "success", received: true });
  });

  // Synthflow Real-time Notifications (Partial results/Events)
  app.post("/api/synthflow-notifications", (req, res) => {
    console.log("Synthflow Notification Event:", req.body);
    // Handle specific events like 'call_started', 'user_speaking', etc.
    res.status(200).json({ status: "success" });
  });

  // Synthflow Data Responses (Full transcripts/Final data)
  app.post("/api/synthflow-results", (req, res) => {
    console.log("Synthflow Call Result Data:", req.body);
    // Process final outcome of the call
    res.status(200).json({ status: "success" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AgroLink running on http://localhost:${PORT}`);
  });
}

startServer();
