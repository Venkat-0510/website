const path = require("path");
const fs = require("fs").promises;
const imageUtils = require("../utils/imageUtils");
const convertUtils = require("../utils/convertUtils");
const pdfUtils = require("../utils/pdfUtils");

// Simple in-memory file storage for sharing (in production, use a database)
const fileStorage = new Map();

/**
 * Convert various file formats to PDF
 */
exports.convertToPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const format = req.body.format || "word";
    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();

    let pdfBytes;

    // Handle image to PDF
    if ([".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"].includes(ext)) {
      pdfBytes = await imageUtils.imageToPDF(filePath);
    }
    // Handle Word to PDF
    else if ([".doc", ".docx"].includes(ext) || format === "word") {
      pdfBytes = await convertUtils.wordToPDF(filePath);
    }
    // Handle Excel to PDF
    else if ([".xls", ".xlsx"].includes(ext) || format === "excel") {
      pdfBytes = await convertUtils.excelToPDF(filePath);
    }
    // Handle PPT to PDF
    else if ([".ppt", ".pptx"].includes(ext) || format === "ppt") {
      pdfBytes = await convertUtils.pptToPDF(filePath);
    } else {
      res.status(400).json({ error: "Unsupported file format" });
      await fs.unlink(filePath);
      return;
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="converted.pdf"');
    res.send(pdfBytes);
    await fs.unlink(filePath);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert PDF to Word
 */
exports.pdfToWord = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const result = await convertUtils.pdfToWord(req.file.path);

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    res.setHeader("Content-Disposition", 'attachment; filename="converted.docx"');
    res.send(result);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert PDF to CSV
 */
exports.pdfToCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const result = await convertUtils.pdfToCSV(req.file.path);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="converted.csv"');
    res.send(result);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert PDF to PPT
 */
exports.pdfToPPT = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    res.status(501).json({
      error: "PDF to PPT conversion requires LibreOffice or similar system tools.",
    });

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert PDF to JPG
 */
exports.pdfToJPG = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    res.status(501).json({
      error: "PDF to JPG conversion requires pdf-poppler. Install: npm install pdf-poppler",
    });

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert PDF to PNG
 */
exports.pdfToPNG = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    res.status(501).json({
      error: "PDF to PNG conversion requires pdf-poppler. Install: npm install pdf-poppler",
    });

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert PDF to TXT
 */
exports.pdfToTXT = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const text = await pdfUtils.pdfToText(req.file.path);

    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Content-Disposition", 'attachment; filename="converted.txt"');
    res.send(text);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert PDF to URL (upload and return shareable link)
 */
exports.pdfToURL = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const fileId = Date.now().toString(36) + Math.random().toString(36).substr(2);
    const fileBuffer = await fs.readFile(req.file.path);

    // Store file in memory (in production, use cloud storage)
    fileStorage.set(fileId, {
      buffer: fileBuffer,
      filename: req.file.originalname,
      uploadedAt: new Date(),
    });

    // Clean up uploaded file
    await fs.unlink(req.file.path);

    const baseUrl = req.protocol + "://" + req.get("host");
    const shareUrl = `${baseUrl}/api/convert/share/${fileId}`;

    res.json({
      url: shareUrl,
      fileId: fileId,
      message: "PDF uploaded successfully. Share this URL to download the file.",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Share PDF file by ID
 */
exports.sharePDF = async (req, res) => {
  try {
    const fileId = req.params.id;
    const fileData = fileStorage.get(fileId);

    if (!fileData) {
      return res.status(404).json({ error: "File not found or expired" });
    }

    // Check if file is older than 24 hours (optional cleanup)
    const hoursSinceUpload = (new Date() - fileData.uploadedAt) / (1000 * 60 * 60);
    if (hoursSinceUpload > 24) {
      fileStorage.delete(fileId);
      return res.status(404).json({ error: "File expired" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${fileData.filename}"`);
    res.send(fileData.buffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

