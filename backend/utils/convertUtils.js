const mammoth = require("mammoth");
const XLSX = require("xlsx");
const { PDFDocument, rgb, StandardFonts } = require("pdf-lib");
const fs = require("fs").promises;
const sharp = require("sharp");
const imageUtils = require("./imageUtils");

/**
 * Convert Word (DOCX) to PDF
 */
async function wordToPDF(filePath) {
  try {
    const result = await mammoth.convertToHtml({ path: filePath });
    const html = result.value;

    // Create PDF from HTML content
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]); // Letter size
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    // Simple text extraction and rendering
    const text = result.value.replace(/<[^>]*>/g, ""); // Strip HTML tags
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
  } catch (error) {
    throw new Error(`Word to PDF conversion failed: ${error.message}`);
  }
}

/**
 * Convert Excel to PDF
 */
async function excelToPDF(filePath) {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    let y = 750;
    data.slice(0, 30).forEach((row, rowIndex) => {
      if (y < 50) {
        const newPage = pdfDoc.addPage([612, 792]);
        y = 750;
      }

      const rowText = Array.isArray(row) ? row.join(" | ") : JSON.stringify(row);
      page.drawText(rowText.substring(0, 80), {
        x: 50,
        y: y,
        size: 10,
        font: font,
        color: rgb(0, 0, 0),
      });
      y -= 15;
    });

    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
  } catch (error) {
    throw new Error(`Excel to PDF conversion failed: ${error.message}`);
  }
}

/**
 * Convert PDF to Word (simplified - extracts text)
 */
async function pdfToWord(filePath) {
  // Note: Full PDF to Word requires complex formatting
  // This is a simplified version that extracts text
  const pdfParse = require("pdf-parse");
  const pdfBuffer = await fs.readFile(filePath);
  const data = await pdfParse(pdfBuffer);

  // Create a simple text file that can be opened in Word
  return Buffer.from(data.text, "utf-8");
}

/**
 * Convert PDF to CSV (extract text as CSV)
 */
async function pdfToCSV(filePath) {
  const pdfParse = require("pdf-parse");
  const pdfBuffer = await fs.readFile(filePath);
  const data = await pdfParse(pdfBuffer);

  // Extract text and convert to CSV format
  const lines = data.text.split("\n").filter((line) => line.trim());
  const csv = lines.map((line) => `"${line.replace(/"/g, '""')}"`).join("\n");

  return Buffer.from(csv, "utf-8");
}

/**
 * Convert PDF to TXT
 */
async function pdfToTXT(filePath) {
  const pdfParse = require("pdf-parse");
  const pdfBuffer = await fs.readFile(filePath);
  const data = await pdfParse(pdfBuffer);

  return Buffer.from(data.text, "utf-8");
}

/**
 * Convert PDF to JPG/PNG (first page)
 */
async function pdfToImage(filePath, format = "jpg") {
  try {
    const pdfPoppler = require("pdf-poppler");
    const path = require("path");
    const fs = require("fs").promises;
    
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
 * Convert PPT to PDF (placeholder - would need LibreOffice or similar)
 */
async function pptToPDF(filePath) {
  throw new Error(
    "PPT to PDF conversion requires LibreOffice or similar. This feature needs system-level tools."
  );
}

/**
 * Convert image to PDF (already in imageUtils, re-export)
 */
async function imageToPDF(filePath) {
  return await imageUtils.imageToPDF(filePath);
}

module.exports = {
  wordToPDF,
  excelToPDF,
  pdfToWord,
  pdfToCSV,
  pdfToTXT,
  pdfToImage,
  pptToPDF,
  imageToPDF,
};

