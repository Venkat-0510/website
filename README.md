# PDF Tools - All-in-One PDF & Image Utility Website

A modern, full-featured web application for PDF and image manipulation, similar to SmallPDF or iLovePDF. Built with Node.js, Express.js, and vanilla JavaScript.

## 🚀 Features

### PDF Tools
- ✏️ **Edit PDF** - Add text, change fonts, and customize colors
- 🔗 **Merge PDFs** - Combine multiple PDF files into one document
- ✂️ **Split PDF** - Extract individual pages from PDF documents
- 📦 **Compress PDF** - Reduce file size while maintaining quality

### Image Tools
- 🔄 **Convert Format** - Convert between JPG, PNG, WEBP, GIF, and BMP
- 📏 **Resize Image** - Resize images with aspect ratio control
- 📄 **Image to PDF** - Convert images to PDF format
- 🗜️ **Compress Image** - Optimize image file sizes

## 🛠️ Tech Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6)
- Responsive design with modern UI/UX
- Font Awesome icons
- Gradient backgrounds and smooth animations

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Multer** - File upload handling
- **pdf-lib** - PDF manipulation
- **PDFKit** - PDF generation
- **Sharp** - Image processing

## 📁 Project Structure

```
pdf-tools-website/
│
├── backend/
│   ├── server.js              # Main server file
│   ├── routes/
│   │   ├── pdfRoutes.js       # PDF API routes
│   │   └── imageRoutes.js     # Image API routes
│   ├── controllers/
│   │   ├── pdfController.js   # PDF business logic
│   │   └── imageController.js # Image business logic
│   ├── utils/
│   │   ├── pdfUtils.js        # PDF utility functions
│   │   └── imageUtils.js      # Image utility functions
│   ├── uploads/               # Temporary file storage
│   └── package.json
│
├── frontend/
│   ├── index.html             # Homepage
│   ├── pages/
│   │   ├── editor.html        # PDF editor page
│   │   ├── image-tools.html   # Image tools page
│   │   └── about.html         # About page
│   ├── css/
│   │   ├── style.css          # Main stylesheet
│   │   └── editor.css         # Editor page styles
│   ├── js/
│   │   ├── main.js            # Homepage JavaScript
│   │   ├── editor.js          # PDF editor logic
│   │   └── api.js             # API communication
│   └── assets/
│       ├── icons/
│       └── images/
│
├── .gitignore
└── README.md
```

## ⚙️ Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd pdf-tools-website
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5000`

## 🎯 Usage

### PDF Editor
1. Navigate to `/editor`
2. Choose a tool (Edit, Merge, Split, or Compress)
3. Upload your PDF file(s)
4. Configure options (for editing: text, position, font, color)
5. Click the action button
6. Download your processed file

### Image Tools
1. Navigate to `/image-tools`
2. Choose a tool (Convert, Resize, Image to PDF, or Compress)
3. Upload your image file
4. Configure options (format, dimensions, quality)
5. Click the action button
6. Download your processed file

## 🔒 Security & Privacy

- All uploaded files are automatically deleted after processing
- Files are stored temporarily in the `backend/uploads` directory
- No file storage or sharing with third parties
- CORS enabled for local development

## 📝 API Endpoints

### PDF Endpoints
- `POST /api/pdf/upload` - Upload PDF file
- `POST /api/pdf/edit` - Edit PDF (add text, change font/color)
- `POST /api/pdf/merge` - Merge multiple PDFs
- `POST /api/pdf/split` - Split PDF into pages
- `POST /api/pdf/compress` - Compress PDF file

### Image Endpoints
- `POST /api/image/upload` - Upload image file
- `POST /api/image/convert` - Convert image format
- `POST /api/image/resize` - Resize image
- `POST /api/image/to-pdf` - Convert image to PDF
- `POST /api/image/compress` - Compress image

## 🎨 Customization

### Changing Colors
Edit CSS variables in `frontend/css/style.css`:
```css
:root {
    --primary-color: #6366f1;
    --secondary-color: #8b5cf6;
    --accent-color: #ec4899;
}
```

### Adding New Tools
1. Add route in `backend/routes/`
2. Create controller in `backend/controllers/`
3. Implement utility function in `backend/utils/`
4. Add frontend UI in `frontend/pages/`
5. Create API call in `frontend/js/api.js`

## 🐛 Troubleshooting

### Port Already in Use
Change the port in `backend/server.js`:
```javascript
const PORT = process.env.PORT || 5000; // Change 5000 to another port
```

### File Upload Errors
- Check file size limits in route files (default: 50MB for PDFs, 20MB for images)
- Ensure `backend/uploads` directory exists and is writable

### CORS Issues
CORS is enabled by default. If you encounter issues, check the CORS configuration in `backend/server.js`.

## 📄 License

MIT License - Feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues, questions, or suggestions, please open an issue on the repository.

---

**Built with ❤️ using Node.js, Express, and modern web technologies**

