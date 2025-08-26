const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors());

// API routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/fitness", require("./routes/fitness"));
app.use("/api/friends", require("./routes/friends"));

// Serve frontend static files (if you put frontend next to backend)
app.use(express.static(path.join(__dirname, "../frontend")));

// For any other routes, optionally serve index.html (SPA-style)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
