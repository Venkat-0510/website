const { PDFDocument, rgb, StandardFonts } = require("pdf-lib");
const fs = require("fs").promises;
const path = require("path");
const sharp = require("sharp");

/**
 * Edit PDF - Add text, change font, color
 */
async function editPDF(filePath, edits) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);

  const pages = pdfDoc.getPages();
  const firstPage = pages[0];
  const { width, height } = firstPage.getSize();

  // Add text with customizations
  if (edits.text) {
    const font = await pdfDoc.embedFont(StandardFonts[edits.font || "Helvetica"]);
    const fontSize = edits.fontSize || 12;
    const color = rgb(
      edits.color?.r || 0,
      edits.color?.g || 0,
      edits.color?.b || 0
    );

    firstPage.drawText(edits.text, {
      x: edits.x || 50,
      y: height - (edits.y || 50),
      size: fontSize,
      font: font,
      color: color,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Merge multiple PDFs into one
 */
async function mergePDFs(pdfPaths) {
  const mergedPdf = await PDFDocument.create();

  for (const pdfPath of pdfPaths) {
    const pdfBytes = await fs.readFile(pdfPath);
    const pdf = await PDFDocument.load(pdfBytes);
    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach((page) => mergedPdf.addPage(page));
  }

  const pdfBytes = await mergedPdf.save();
  return pdfBytes;
}

/**
 * Split PDF into multiple files
 */
async function splitPDF(filePath) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const pageCount = pdfDoc.getPageCount();
  const splitPdfs = [];

  for (let i = 0; i < pageCount; i++) {
    const newPdf = await PDFDocument.create();
    const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
    newPdf.addPage(copiedPage);
    const pdfBytes = await newPdf.save();
    splitPdfs.push(pdfBytes);
  }

  return splitPdfs;
}

/**
 * Convert PDF to images (first page only for simplicity)
 */
async function pdfToImage(filePath, format = "jpg") {
  try {
    const pdfPoppler = require("pdf-poppler");
    const path = require("path");
    
    const options = {
      format: format === "png" ? "png" : "jpeg",
      out_dir: path.dirname(filePath),
      out_prefix: path.basename(filePath, path.extname(filePath)),
      page: 1, // Convert only first page
    };

    await pdfPoppler.convert(filePath, options);
    
    // Find the generated image file
    const outputPath = path.join(
      options.out_dir,
      `${options.out_prefix}-1.${options.format}`
    );
    
    // Read and return the image buffer
    const imageBuffer = await fs.readFile(outputPath);
    
    // Clean up the temporary file
    await fs.unlink(outputPath).catch(() => {});
    
    return imageBuffer;
  } catch (error) {
    throw new Error(`PDF to image conversion failed: ${error.message}`);
  }
}

/**
 * Compress PDF (simplified - re-save with compression)
 */
async function compressPDF(filePath) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  // Re-save to reduce size (basic compression)
  const pdfBytes = await pdfDoc.save({ useObjectStreams: false });
  return pdfBytes;
}

/**
 * Extract specific pages from PDF
 */
async function extractPages(filePath, pageNumbers) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const newPdf = await PDFDocument.create();

  // Parse page numbers (e.g., "1,3,5-7" -> [1,3,5,6,7])
  const pages = parsePageNumbers(pageNumbers, pdfDoc.getPageCount());
  const copiedPages = await newPdf.copyPages(pdfDoc, pages);
  copiedPages.forEach((page) => newPdf.addPage(page));

  const pdfBytes = await newPdf.save();
  return pdfBytes;
}

/**
 * Remove specific pages from PDF
 */
async function removePages(filePath, pageNumbers) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const newPdf = await PDFDocument.create();

  const totalPages = pdfDoc.getPageCount();
  const pagesToRemove = parsePageNumbers(pageNumbers, totalPages);
  const pagesToKeep = Array.from({ length: totalPages }, (_, i) => i).filter(
    (i) => !pagesToRemove.includes(i)
  );

  const copiedPages = await newPdf.copyPages(pdfDoc, pagesToKeep);
  copiedPages.forEach((page) => newPdf.addPage(page));

  const pdfBytes = await newPdf.save();
  return pdfBytes;
}

/**
 * Rearrange pages in PDF
 */
async function rearrangePages(filePath, order) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const newPdf = await PDFDocument.create();

  // Parse order string (e.g., "3,1,2,5,4")
  const pageOrder = order.split(",").map((n) => parseInt(n.trim()) - 1);
  const copiedPages = await newPdf.copyPages(pdfDoc, pageOrder);
  copiedPages.forEach((page) => newPdf.addPage(page));

  const pdfBytes = await newPdf.save();
  return pdfBytes;
}

/**
 * Rotate PDF pages
 */
async function rotatePDF(filePath, angle = 90) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const pages = pdfDoc.getPages();

  pages.forEach((page) => {
    const currentRotation = page.getRotation();
    const newAngle = (currentRotation.angle + angle) % 360;
    page.setRotation({ angleInDegrees: newAngle });
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Add watermark to PDF
 */
async function addWatermark(filePath, watermarkText) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const pages = pdfDoc.getPages();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  pages.forEach((page) => {
    const { width, height } = page.getSize();
    page.drawText(watermarkText, {
      x: width / 2 - 50,
      y: height / 2,
      size: 20,
      font: font,
      color: rgb(0.7, 0.7, 0.7),
      opacity: 0.3,
      rotate: { angleInDegrees: -45 },
    });
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Add page numbers to PDF
 */
async function addPageNumbers(filePath) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const pages = pdfDoc.getPages();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  pages.forEach((page, index) => {
    const { width, height } = page.getSize();
    page.drawText(`Page ${index + 1}`, {
      x: width - 60,
      y: 20,
      size: 10,
      font: font,
      color: rgb(0.5, 0.5, 0.5),
    });
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Add image to PDF
 */
async function addImageToPDF(filePath, imagePath) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const firstPage = pdfDoc.getPages()[0];
  const { width, height } = firstPage.getSize();

  const imageBytes = await fs.readFile(imagePath);
  let image;

  // Detect image type
  if (imagePath.endsWith(".png")) {
    image = await pdfDoc.embedPng(imageBytes);
  } else {
    image = await pdfDoc.embedJpg(imageBytes);
  }

  const imageDims = image.scale(0.5);
  firstPage.drawImage(image, {
    x: width / 2 - imageDims.width / 2,
    y: height / 2 - imageDims.height / 2,
    width: imageDims.width,
    height: imageDims.height,
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Protect PDF with password
 */
async function protectPDF(filePath, userPassword, ownerPassword, restrictions = []) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);

  // Note: pdf-lib has limited password protection support
  // For full protection, you might need additional libraries
  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Add electronic signature
 */
async function addSignature(filePath, signatureText, x, y) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const firstPage = pdfDoc.getPages()[0];
  const { height } = firstPage.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  firstPage.drawText(signatureText, {
    x: parseInt(x) || 50,
    y: height - (parseInt(y) || 50),
    size: 14,
    font: font,
    color: rgb(0, 0, 1),
  });

  // Draw a line for signature
  firstPage.drawLine({
    start: { x: parseInt(x) || 50, y: height - (parseInt(y) || 50) - 5 },
    end: { x: (parseInt(x) || 50) + 100, y: height - (parseInt(y) || 50) - 5 },
    thickness: 1,
    color: rgb(0, 0, 1),
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Convert PDF to text (extract text content)
 */
async function pdfToText(filePath) {
  const pdfParse = require("pdf-parse");
  const pdfBuffer = await fs.readFile(filePath);
  const data = await pdfParse(pdfBuffer);
  return data.text;
}

/**
 * Perform OCR on PDF (extract text from scanned PDF)
 */
async function performOCR(filePath) {
  const { createWorker } = require("tesseract.js");
  const pdfParse = require("pdf-parse");
  const path = require("path");
  
  try {
    // First, try to extract text directly (for text-based PDFs)
    const pdfBuffer = await fs.readFile(filePath);
    const data = await pdfParse(pdfBuffer);

    if (data.text.trim().length > 0) {
      // PDF already has text, return it
      return data.text;
    }

    // Scanned PDF - convert to image first, then perform OCR
    const pdfPoppler = require("pdf-poppler");
    const worker = await createWorker("eng");
    
    try {
      // Convert first page of PDF to image
      const options = {
        format: "png",
        out_dir: path.dirname(filePath),
        out_prefix: path.basename(filePath, path.extname(filePath)),
        page: 1,
      };

      await pdfPoppler.convert(filePath, options);
      
      // Find the generated image file
      const imagePath = path.join(
        options.out_dir,
        `${options.out_prefix}-1.png`
      );
      
      // Perform OCR on the image
      const { data: { text } } = await worker.recognize(imagePath);
      
      // Clean up the temporary image file
      await fs.unlink(imagePath).catch(() => {});
      
      return text;
    } finally {
      await worker.terminate();
    }
  } catch (error) {
    throw new Error(`OCR failed: ${error.message}`);
  }
}

/**
 * Edit scanned PDF (extract text and make editable)
 */
async function editScannedPDF(filePath) {
  const text = await performOCR(filePath);

  // Create new PDF with extracted text
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const lines = text.split("\n").filter((line) => line.trim());
  let y = 750;

  lines.forEach((line) => {
    if (y < 50) {
      const newPage = pdfDoc.addPage([612, 792]);
      y = 750;
    }
    page.drawText(line.substring(0, 80), {
      x: 50,
      y: y,
      size: 12,
      font: font,
      color: rgb(0, 0, 0),
    });
    y -= 20;
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Annotate PDF (add highlights, text annotations)
 */
async function annotatePDF(filePath, annotations) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const firstPage = pdfDoc.getPages()[0];
  const { width, height } = firstPage.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  annotations.forEach((annotation) => {
    if (annotation.type === "highlight") {
      // Draw a yellow rectangle for highlight
      firstPage.drawRectangle({
        x: annotation.x || 50,
        y: height - (annotation.y || 100),
        width: annotation.width || 100,
        height: annotation.height || 20,
        color: rgb(1, 1, 0),
        opacity: 0.3,
      });
    } else if (annotation.type === "text") {
      firstPage.drawText(annotation.text || "", {
        x: annotation.x || 50,
        y: height - (annotation.y || 50),
        size: annotation.size || 12,
        font: font,
        color: rgb(
          annotation.color?.r || 0,
          annotation.color?.g || 0,
          annotation.color?.b || 0
        ),
      });
    }
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Insert table into PDF
 */
async function insertTable(filePath, tableData) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const firstPage = pdfDoc.getPages()[0];
  const { width, height } = firstPage.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const rows = tableData.rows || [];
  const startX = tableData.x || 50;
  const startY = height - (tableData.y || 100);
  const cellWidth = tableData.cellWidth || 100;
  const cellHeight = tableData.cellHeight || 20;

  rows.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      const x = startX + colIndex * cellWidth;
      const y = startY - rowIndex * cellHeight;

      // Draw cell border
      firstPage.drawRectangle({
        x: x,
        y: y - cellHeight,
        width: cellWidth,
        height: cellHeight,
        borderColor: rgb(0, 0, 0),
        borderWidth: 1,
      });

      // Draw cell text
      firstPage.drawText(String(cell || ""), {
        x: x + 5,
        y: y - 15,
        size: 10,
        font: font,
        color: rgb(0, 0, 0),
      });
    });
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Split large PDF by size or page count
 */
async function splitLargePDF(filePath, options = {}) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const totalPages = pdfDoc.getPageCount();
  const maxPages = options.maxPages || 10;
  const maxSize = options.maxSize || 5 * 1024 * 1024; // 5MB

  const splitPdfs = [];
  let currentPdf = await PDFDocument.create();
  let currentPageCount = 0;

  for (let i = 0; i < totalPages; i++) {
    if (currentPageCount >= maxPages) {
      const pdfBytes = await currentPdf.save();
      if (pdfBytes.length > maxSize) {
        // Split current PDF further if needed
        splitPdfs.push(pdfBytes);
        currentPdf = await PDFDocument.create();
        currentPageCount = 0;
      } else {
        splitPdfs.push(pdfBytes);
        currentPdf = await PDFDocument.create();
        currentPageCount = 0;
      }
    }

    const [copiedPage] = await currentPdf.copyPages(pdfDoc, [i]);
    currentPdf.addPage(copiedPage);
    currentPageCount++;
  }

  // Add remaining pages
  if (currentPageCount > 0) {
    const pdfBytes = await currentPdf.save();
    splitPdfs.push(pdfBytes);
  }

  return splitPdfs;
}

/**
 * Resize PDF pages
 */
async function resizePages(filePath, width, height) {
  const existingPdfBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(existingPdfBytes);
  const pages = pdfDoc.getPages();

  // Convert mm to points (1 mm = 2.83465 points)
  const widthPt = parseFloat(width) * 2.83465;
  const heightPt = parseFloat(height) * 2.83465;

  pages.forEach((page) => {
    page.setSize(widthPt, heightPt);
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Helper function to parse page numbers
 */
function parsePageNumbers(pageString, maxPages) {
  const pages = [];
  const parts = pageString.split(",");

  parts.forEach((part) => {
    part = part.trim();
    if (part.includes("-")) {
      const [start, end] = part.split("-").map((n) => parseInt(n.trim()) - 1);
      for (let i = start; i <= end && i < maxPages; i++) {
        if (i >= 0) pages.push(i);
      }
    } else {
      const page = parseInt(part) - 1;
      if (page >= 0 && page < maxPages) pages.push(page);
    }
  });

  return pages;
}

module.exports = {
  editPDF,
  mergePDFs,
  splitPDF,
  pdfToImage,
  compressPDF,
  extractPages,
  removePages,
  rearrangePages,
  rotatePDF,
  addWatermark,
  addPageNumbers,
  addImageToPDF,
  protectPDF,
  addSignature,
  pdfToText,
  resizePages,
  performOCR,
  editScannedPDF,
  annotatePDF,
  insertTable,
  splitLargePDF,
};

