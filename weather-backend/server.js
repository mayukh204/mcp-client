import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { processMessage } from "./claude.js";

const app = express();
const PORT = 5050; // use 5050 to avoid macOS conflicts

app.use(cors());
app.use(bodyParser.json());

app.get("/", (req, res) => {
  res.send("Weather backend is running 🚀");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    console.log("Incoming message:", message);

    const reply = await processMessage(message);

    res.json({ reply });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
