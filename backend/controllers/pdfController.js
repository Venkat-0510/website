const path = require("path");
const fs = require("fs").promises;
const pdfUtils = require("../utils/pdfUtils");

/**
 * Upload and return PDF info
 */
exports.uploadPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    res.json({
      message: "PDF uploaded successfully",
      filename: req.file.filename,
      size: req.file.size,
      path: req.file.path,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Edit PDF - Add text, change font, color
 */
exports.editPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const edits = JSON.parse(req.body.edits || "{}");
    const pdfBytes = await pdfUtils.editPDF(req.file.path, edits);

    // Send PDF as response
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="edited-${req.file.originalname}"`);
    res.send(pdfBytes);

    // Clean up uploaded file
    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Merge multiple PDFs
 */
exports.mergePDFs = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No PDF files uploaded" });
    }

    const pdfPaths = req.files.map((file) => file.path);
    const mergedPdfBytes = await pdfUtils.mergePDFs(pdfPaths);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="merged.pdf"');
    res.send(mergedPdfBytes);

    // Clean up uploaded files
    for (const file of req.files) {
      await fs.unlink(file.path);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Split PDF into individual pages
 */
exports.splitPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const splitPdfs = await pdfUtils.splitPDF(req.file.path);

    // Return all pages as ZIP
    if (splitPdfs.length > 1) {
      const AdmZip = require("adm-zip");
      const zip = new AdmZip();

      splitPdfs.forEach((pdfBytes, index) => {
        zip.addFile(`page-${index + 1}.pdf`, pdfBytes);
      });

      const zipBuffer = zip.toBuffer();
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", 'attachment; filename="split-pages.zip"');
      res.send(zipBuffer);
    } else {
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'attachment; filename="page-1.pdf"');
      res.send(splitPdfs[0]);
    }

    // Clean up uploaded file
    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert PDF to Image
 */
exports.pdfToImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    // This requires additional setup - returning error for now
    res.status(501).json({
      error: "PDF to Image conversion requires additional libraries. Please use a client-side solution.",
    });

    // Clean up uploaded file
    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Compress PDF
 */
exports.compressPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const compressedPdfBytes = await pdfUtils.compressPDF(req.file.path);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="compressed-${req.file.originalname}"`);
    res.send(compressedPdfBytes);

    // Clean up uploaded file
    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Extract pages from PDF
 */
exports.extractPages = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const pageNumbers = req.body.pages;
    if (!pageNumbers) {
      return res.status(400).json({ error: "Page numbers are required" });
    }

    const pdfBytes = await pdfUtils.extractPages(req.file.path, pageNumbers);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="extracted-pages.pdf"');
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Remove pages from PDF
 */
exports.removePages = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const pageNumbers = req.body.pages;
    if (!pageNumbers) {
      return res.status(400).json({ error: "Page numbers are required" });
    }

    const pdfBytes = await pdfUtils.removePages(req.file.path, pageNumbers);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="removed-pages.pdf"');
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Rearrange pages in PDF
 */
exports.rearrangePages = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const order = req.body.order;
    if (!order) {
      return res.status(400).json({ error: "Page order is required" });
    }

    const pdfBytes = await pdfUtils.rearrangePages(req.file.path, order);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="rearranged.pdf"');
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Rotate PDF
 */
exports.rotatePDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const angle = parseInt(req.body.angle) || 90;
    const pdfBytes = await pdfUtils.rotatePDF(req.file.path, angle);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="rotated-${req.file.originalname}"`);
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Add watermark to PDF
 */
exports.addWatermark = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const watermarkText = req.body.watermark || "CONFIDENTIAL";
    const pdfBytes = await pdfUtils.addWatermark(req.file.path, watermarkText);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="watermarked-${req.file.originalname}"`);
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Remove watermark (placeholder - would need advanced processing)
 */
exports.removeWatermark = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    res.status(501).json({
      error: "Watermark removal requires advanced image processing. This feature is not yet implemented.",
    });

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Add page numbers to PDF
 */
exports.addPageNumbers = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const pdfBytes = await pdfUtils.addPageNumbers(req.file.path);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="numbered-${req.file.originalname}"`);
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Add image to PDF
 */
exports.addImageToPDF = async (req, res) => {
  try {
    if (!req.files || !req.files.pdf || !req.files.image) {
      return res.status(400).json({ error: "Both PDF and image files are required" });
    }

    const pdfBytes = await pdfUtils.addImageToPDF(req.files.pdf[0].path, req.files.image[0].path);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="with-image-${req.files.pdf[0].originalname}"`);
    res.send(pdfBytes);

    await fs.unlink(req.files.pdf[0].path);
    await fs.unlink(req.files.image[0].path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Protect PDF with password
 */
exports.protectPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const userPassword = req.body.userPassword || "";
    const ownerPassword = req.body.ownerPassword || "";
    const restrictions = req.body.restrictions || [];

    const pdfBytes = await pdfUtils.protectPDF(req.file.path, userPassword, ownerPassword, restrictions);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="protected-${req.file.originalname}"`);
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Unlock PDF (placeholder)
 */
exports.unlockPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    res.status(501).json({
      error: "PDF unlocking requires password verification. This feature needs additional implementation.",
    });

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Add electronic signature
 */
exports.addSignature = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const signatureText = req.body.signature || "Signature";
    const x = req.body.x || 50;
    const y = req.body.y || 50;

    const pdfBytes = await pdfUtils.addSignature(req.file.path, signatureText, x, y);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="signed-${req.file.originalname}"`);
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Resize PDF pages
 */
exports.resizePages = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const width = req.body.width || 210;
    const height = req.body.height || 297;

    const pdfBytes = await pdfUtils.resizePages(req.file.path, width, height);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="resized-${req.file.originalname}"`);
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert PDF to other formats
 */
exports.convertPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const format = req.body.format || "txt";
    const convertUtils = require("../utils/convertUtils");

    let result;
    let contentType = "application/pdf";
    let filename = `converted.${format}`;

    switch (format) {
      case "txt":
        result = await pdfUtils.pdfToText(req.file.path);
        contentType = "text/plain";
        break;
      case "csv":
        result = await convertUtils.pdfToCSV(req.file.path);
        contentType = "text/csv";
        break;
      case "word":
        result = await convertUtils.pdfToWord(req.file.path);
        contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        filename = "converted.docx";
        break;
      case "jpg":
      case "png":
        res.status(501).json({
          error: "PDF to image conversion requires pdf-poppler. Install: npm install pdf-poppler",
        });
        await fs.unlink(req.file.path);
        return;
      default:
        res.status(400).json({ error: "Unsupported format" });
        await fs.unlink(req.file.path);
        return;
    }

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(result);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Perform OCR on PDF
 */
exports.performOCR = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const text = await pdfUtils.performOCR(req.file.path);

    res.json({
      text: text,
      message: "OCR completed successfully",
    });

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Edit scanned PDF
 */
exports.editScannedPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const pdfBytes = await pdfUtils.editScannedPDF(req.file.path);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="edited-scanned-${req.file.originalname}"`);
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Annotate PDF
 */
exports.annotatePDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const annotations = JSON.parse(req.body.annotations || "[]");
    const pdfBytes = await pdfUtils.annotatePDF(req.file.path, annotations);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="annotated-${req.file.originalname}"`);
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Insert table into PDF
 */
exports.insertTable = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const tableData = JSON.parse(req.body.tableData || "{}");
    const pdfBytes = await pdfUtils.insertTable(req.file.path, tableData);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="with-table-${req.file.originalname}"`);
    res.send(pdfBytes);

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Batch merge PDFs (returns ZIP)
 */
exports.batchMerge = async (req, res) => {
  try {
    if (!req.files || req.files.length < 2) {
      return res.status(400).json({ error: "At least 2 PDF files required" });
    }

    const AdmZip = require("adm-zip");
    const zip = new AdmZip();
    const pdfPaths = req.files.map((file) => file.path);

    // Merge all PDFs
    const mergedPdfBytes = await pdfUtils.mergePDFs(pdfPaths);
    zip.addFile("merged.pdf", mergedPdfBytes);

    const zipBuffer = zip.toBuffer();

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", 'attachment; filename="merged-pdfs.zip"');
    res.send(zipBuffer);

    // Clean up
    for (const file of req.files) {
      await fs.unlink(file.path);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Split large PDF
 */
exports.splitLargePDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    const maxPages = parseInt(req.body.maxPages) || 10;
    const maxSize = parseInt(req.body.maxSize) || 5 * 1024 * 1024; // 5MB

    const splitPdfs = await pdfUtils.splitLargePDF(req.file.path, {
      maxPages,
      maxSize,
    });

    // Return as ZIP if multiple files
    if (splitPdfs.length > 1) {
      const AdmZip = require("adm-zip");
      const zip = new AdmZip();

      splitPdfs.forEach((pdfBytes, index) => {
        zip.addFile(`part-${index + 1}.pdf`, pdfBytes);
      });

      const zipBuffer = zip.toBuffer();
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", 'attachment; filename="split-pdfs.zip"');
      res.send(zipBuffer);
    } else {
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'attachment; filename="split.pdf"');
      res.send(splitPdfs[0]);
    }

    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

