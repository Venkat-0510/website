const express = require("express");
const cors = require("cors");
const path = require("path");
const pdfRoutes = require("./routes/pdfRoutes");
const imageRoutes = require("./routes/imageRoutes");
const convertRoutes = require("./routes/convertRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// API Routes
app.use("/api/pdf", pdfRoutes);
app.use("/api/image", imageRoutes);
app.use("/api/convert", convertRoutes);

// Serve frontend pages
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.get("/editor", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/editor.html"));
});

app.get("/image-tools", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/image-tools.html"));
});

app.get("/convert", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/convert.html"));
});

app.get("/pages", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/pages.html"));
});

app.get("/security", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/security.html"));
});

app.get("/about", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/about.html"));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

