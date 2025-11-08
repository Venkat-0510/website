const path = require("path");
const fs = require("fs").promises;
const imageUtils = require("../utils/imageUtils");

/**
 * Upload and return image info
 */
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    res.json({
      message: "Image uploaded successfully",
      filename: req.file.filename,
      size: req.file.size,
      path: req.file.path,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert image format
 */
exports.convertFormat = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    const outputFormat = req.body.format || "png";
    const convertedBuffer = await imageUtils.convertFormat(req.file.path, outputFormat);

    res.setHeader("Content-Type", `image/${outputFormat}`);
    res.setHeader("Content-Disposition", `attachment; filename="converted.${outputFormat}"`);
    res.send(convertedBuffer);

    // Clean up uploaded file
    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Resize image
 */
exports.resizeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    const width = parseInt(req.body.width) || 800;
    const height = parseInt(req.body.height) || 600;
    const maintainAspectRatio = req.body.maintainAspectRatio !== "false";

    const resizedBuffer = await imageUtils.resizeImage(
      req.file.path,
      width,
      height,
      maintainAspectRatio
    );

    const ext = path.extname(req.file.originalname).slice(1) || "png";
    res.setHeader("Content-Type", `image/${ext}`);
    res.setHeader("Content-Disposition", `attachment; filename="resized-${req.file.originalname}"`);
    res.send(resizedBuffer);

    // Clean up uploaded file
    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Convert image to PDF
 */
exports.imageToPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    const pdfBytes = await imageUtils.imageToPDF(req.file.path);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="converted.pdf"`);
    res.send(pdfBytes);

    // Clean up uploaded file
    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Compress image
 */
exports.compressImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    const quality = parseInt(req.body.quality) || 80;
    const compressedBuffer = await imageUtils.compressImage(req.file.path, quality);

    const ext = path.extname(req.file.originalname).slice(1) || "jpg";
    res.setHeader("Content-Type", `image/${ext}`);
    res.setHeader("Content-Disposition", `attachment; filename="compressed-${req.file.originalname}"`);
    res.send(compressedBuffer);

    // Clean up uploaded file
    await fs.unlink(req.file.path);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

