const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const pdfController = require("../controllers/pdfController");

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
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed!"), false);
    }
  },
});

// PDF Routes
router.post("/upload", upload.single("pdf"), pdfController.uploadPDF);
router.post("/edit", upload.single("pdf"), pdfController.editPDF);
router.post("/merge", upload.array("pdfs", 10), pdfController.mergePDFs);
router.post("/split", upload.single("pdf"), pdfController.splitPDF);
router.post("/to-image", upload.single("pdf"), pdfController.pdfToImage);
router.post("/compress", upload.single("pdf"), pdfController.compressPDF);
router.post("/extract-pages", upload.single("pdf"), pdfController.extractPages);
router.post("/remove-pages", upload.single("pdf"), pdfController.removePages);
router.post("/delete-pages", upload.single("pdf"), pdfController.removePages); // Alias
router.post("/rearrange-pages", upload.single("pdf"), pdfController.rearrangePages);
router.post("/rotate", upload.single("pdf"), pdfController.rotatePDF);
router.post("/add-watermark", upload.single("pdf"), pdfController.addWatermark);
router.post("/remove-watermark", upload.single("pdf"), pdfController.removeWatermark);
router.post("/add-page-numbers", upload.single("pdf"), pdfController.addPageNumbers);
router.post("/add-image", upload.fields([{ name: "pdf" }, { name: "image" }]), pdfController.addImageToPDF);
router.post("/protect", upload.single("pdf"), pdfController.protectPDF);
router.post("/unlock", upload.single("pdf"), pdfController.unlockPDF);
router.post("/esign", upload.single("pdf"), pdfController.addSignature);
router.post("/resize-pages", upload.single("pdf"), pdfController.resizePages);
router.post("/resize", upload.single("pdf"), pdfController.resizePages); // Alias
router.post("/convert", upload.single("pdf"), pdfController.convertPDF);
router.post("/ocr", upload.single("pdf"), pdfController.performOCR);
router.post("/edit-scanned", upload.single("pdf"), pdfController.editScannedPDF);
router.post("/annotate", upload.single("pdf"), pdfController.annotatePDF);
router.post("/insert-table", upload.single("pdf"), pdfController.insertTable);
router.post("/batch-merge", upload.array("pdfs", 20), pdfController.batchMerge);
router.post("/split-large", upload.single("pdf"), pdfController.splitLargePDF);

module.exports = router;

