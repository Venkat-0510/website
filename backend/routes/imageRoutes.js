const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const imageController = require("../controllers/imageController");

// Configure multer for image uploads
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
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|bmp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"), false);
    }
  },
});

// Image Routes
router.post("/upload", upload.single("image"), imageController.uploadImage);
router.post("/convert", upload.single("image"), imageController.convertFormat);
router.post("/resize", upload.single("image"), imageController.resizeImage);
router.post("/to-pdf", upload.single("image"), imageController.imageToPDF);
router.post("/compress", upload.single("image"), imageController.compressImage);

module.exports = router;

