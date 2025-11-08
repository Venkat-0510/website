const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const convertController = require("../controllers/convertController");

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
});

// Convert routes - To PDF
router.post("/to-pdf", upload.single("file"), convertController.convertToPDF);
router.post("/word-to-pdf", upload.single("file"), convertController.convertToPDF);
router.post("/ppt-to-pdf", upload.single("file"), convertController.convertToPDF);
router.post("/excel-to-pdf", upload.single("file"), convertController.convertToPDF);
router.post("/jpg-to-pdf", upload.single("file"), convertController.convertToPDF);
router.post("/png-to-pdf", upload.single("file"), convertController.convertToPDF);

// Convert routes - From PDF
router.post("/pdf-to-word", upload.single("pdf"), convertController.pdfToWord);
router.post("/pdf-to-csv", upload.single("pdf"), convertController.pdfToCSV);
router.post("/pdf-to-ppt", upload.single("pdf"), convertController.pdfToPPT);
router.post("/pdf-to-jpg", upload.single("pdf"), convertController.pdfToJPG);
router.post("/pdf-to-png", upload.single("pdf"), convertController.pdfToPNG);
router.post("/pdf-to-txt", upload.single("pdf"), convertController.pdfToTXT);
router.post("/pdf-to-url", upload.single("pdf"), convertController.pdfToURL);

// Share route
router.get("/share/:id", convertController.sharePDF);

module.exports = router;

