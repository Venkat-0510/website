const sharp = require("sharp");
const { PDFDocument, rgb } = require("pdf-lib");
const fs = require("fs").promises;

/**
 * Convert image format (JPG, PNG, WEBP, etc.)
 */
async function convertFormat(inputPath, outputFormat) {
  const image = sharp(inputPath);
  let outputBuffer;

  switch (outputFormat.toLowerCase()) {
    case "jpg":
    case "jpeg":
      outputBuffer = await image.jpeg({ quality: 90 }).toBuffer();
      break;
    case "png":
      outputBuffer = await image.png({ compressionLevel: 9 }).toBuffer();
      break;
    case "webp":
      outputBuffer = await image.webp({ quality: 90 }).toBuffer();
      break;
    case "gif":
      outputBuffer = await image.gif().toBuffer();
      break;
    case "bmp":
      outputBuffer = await image.bmp().toBuffer();
      break;
    default:
      throw new Error(`Unsupported format: ${outputFormat}`);
  }

  return outputBuffer;
}

/**
 * Resize image
 */
async function resizeImage(inputPath, width, height, maintainAspectRatio = true) {
  const image = sharp(inputPath);
  let outputBuffer;

  if (maintainAspectRatio) {
    outputBuffer = await image
      .resize(width, height, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .toBuffer();
  } else {
    outputBuffer = await image.resize(width, height).toBuffer();
  }

  return outputBuffer;
}

/**
 * Convert image to PDF
 */
async function imageToPDF(inputPath) {
  const imageBuffer = await fs.readFile(inputPath);
  const image = sharp(imageBuffer);
  const metadata = await image.metadata();

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([metadata.width, metadata.height]);

  // Convert image to PNG for embedding
  const pngBuffer = await image.png().toBuffer();
  const pngImage = await pdfDoc.embedPng(pngBuffer);

  page.drawImage(pngImage, {
    x: 0,
    y: 0,
    width: metadata.width,
    height: metadata.height,
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Compress image
 */
async function compressImage(inputPath, quality = 80) {
  const image = sharp(inputPath);
  const metadata = await image.metadata();

  let outputBuffer;

  // Compress based on format
  if (metadata.format === "jpeg" || metadata.format === "jpg") {
    outputBuffer = await image.jpeg({ quality, mozjpeg: true }).toBuffer();
  } else if (metadata.format === "png") {
    outputBuffer = await image.png({ compressionLevel: 9, quality }).toBuffer();
  } else if (metadata.format === "webp") {
    outputBuffer = await image.webp({ quality }).toBuffer();
  } else {
    // For other formats, convert to JPEG
    outputBuffer = await image.jpeg({ quality }).toBuffer();
  }

  return outputBuffer;
}

module.exports = {
  convertFormat,
  resizeImage,
  imageToPDF,
  compressImage,
};

