# PDF Tools API Documentation

Complete backend API documentation for all PDF and image utility features.

## Base URL
```
http://localhost:5000
```

## PDF Routes (`/api/pdf`)

### 1. Compression & Conversion

#### Compress PDF
```http
POST /api/pdf/compress
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** PDF file (blob)

#### Convert PDF
```http
POST /api/pdf/convert
Content-Type: multipart/form-data

Body: 
  - pdf (file)
  - format (string): "txt", "csv", "word", "jpg", "png"
```
**Response:** Converted file (blob)

#### Perform OCR
```http
POST /api/pdf/ocr
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** JSON with extracted text
```json
{
  "text": "extracted text...",
  "message": "OCR completed successfully"
}
```

#### Edit Scanned PDF
```http
POST /api/pdf/edit-scanned
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** PDF file (blob) with extracted text

#### Resize PDF Pages
```http
POST /api/pdf/resize
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - width (number): width in mm
  - height (number): height in mm
```
**Response:** PDF file (blob)

### 2. Page Management

#### Split PDF
```http
POST /api/pdf/split
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** ZIP file containing individual page PDFs

#### Merge PDFs
```http
POST /api/pdf/merge
Content-Type: multipart/form-data

Body: pdfs (files[]): multiple PDF files
```
**Response:** Merged PDF file (blob)

#### Rearrange Pages
```http
POST /api/pdf/rearrange-pages
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - order (string): "3,1,2,5,4" (comma-separated page numbers)
```
**Response:** PDF file (blob)

#### Extract Pages
```http
POST /api/pdf/extract-pages
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - pages (string): "1,3,5-7" (page numbers or ranges)
```
**Response:** PDF file (blob) with extracted pages

#### Remove Pages
```http
POST /api/pdf/remove-pages
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - pages (string): "2,4,6-8" (page numbers to remove)
```
**Response:** PDF file (blob)

#### Batch Merge
```http
POST /api/pdf/batch-merge
Content-Type: multipart/form-data

Body: pdfs (files[]): multiple PDF files
```
**Response:** ZIP file with merged PDF

#### Split Large PDF
```http
POST /api/pdf/split-large
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - maxPages (number, optional): default 10
  - maxSize (number, optional): default 5MB
```
**Response:** ZIP file if multiple parts, or PDF if single part

### 3. PDF Editing

#### Edit PDF (Add Text)
```http
POST /api/pdf/edit
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - edits (JSON string): {
      "text": "Text to add",
      "x": 50,
      "y": 50,
      "fontSize": 12,
      "font": "Helvetica",
      "color": {"r": 0, "g": 0, "b": 0}
    }
```
**Response:** PDF file (blob)

#### Rotate PDF
```http
POST /api/pdf/rotate
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - angle (number): 90, 180, or -90
```
**Response:** PDF file (blob)

#### Add Watermark
```http
POST /api/pdf/add-watermark
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - watermark (string, optional): watermark text
```
**Response:** PDF file (blob)

#### Remove Watermark
```http
POST /api/pdf/remove-watermark
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** Error (feature requires advanced processing)

#### Add Page Numbers
```http
POST /api/pdf/add-page-numbers
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** PDF file (blob)

#### Add Image to PDF
```http
POST /api/pdf/add-image
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - image (file)
```
**Response:** PDF file (blob)

#### Annotate PDF
```http
POST /api/pdf/annotate
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - annotations (JSON string): [
      {
        "type": "highlight",
        "x": 50,
        "y": 100,
        "width": 100,
        "height": 20
      },
      {
        "type": "text",
        "text": "Annotation text",
        "x": 50,
        "y": 50,
        "size": 12,
        "color": {"r": 0, "g": 0, "b": 1}
      }
    ]
```
**Response:** PDF file (blob)

#### Insert Table
```http
POST /api/pdf/insert-table
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - tableData (JSON string): {
      "rows": [["Header1", "Header2"], ["Data1", "Data2"]],
      "x": 50,
      "y": 100,
      "cellWidth": 100,
      "cellHeight": 20
    }
```
**Response:** PDF file (blob)

### 4. Security & Signing

#### Protect PDF
```http
POST /api/pdf/protect
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - userPassword (string, optional)
  - ownerPassword (string, optional)
  - restrictions (string[]): ["print", "copy", "modify"]
```
**Response:** PDF file (blob)

#### Unlock PDF
```http
POST /api/pdf/unlock
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - password (string)
```
**Response:** Error (requires additional implementation)

#### eSign PDF
```http
POST /api/pdf/esign
Content-Type: multipart/form-data

Body:
  - pdf (file)
  - signature (string): signature text
  - x (number): x position
  - y (number): y position
```
**Response:** PDF file (blob)

## Conversion Routes (`/api/convert`)

### To PDF

#### Word to PDF
```http
POST /api/convert/word-to-pdf
Content-Type: multipart/form-data

Body: file (file): .doc or .docx
```
**Response:** PDF file (blob)

#### Excel to PDF
```http
POST /api/convert/excel-to-pdf
Content-Type: multipart/form-data

Body: file (file): .xls or .xlsx
```
**Response:** PDF file (blob)

#### PPT to PDF
```http
POST /api/convert/ppt-to-pdf
Content-Type: multipart/form-data

Body: file (file): .ppt or .pptx
```
**Response:** Error (requires LibreOffice)

#### JPG to PDF
```http
POST /api/convert/jpg-to-pdf
Content-Type: multipart/form-data

Body: file (file): image file
```
**Response:** PDF file (blob)

#### PNG to PDF
```http
POST /api/convert/png-to-pdf
Content-Type: multipart/form-data

Body: file (file): image file
```
**Response:** PDF file (blob)

### From PDF

#### PDF to Word
```http
POST /api/convert/pdf-to-word
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** DOCX file (blob)

#### PDF to CSV
```http
POST /api/convert/pdf-to-csv
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** CSV file (blob)

#### PDF to TXT
```http
POST /api/convert/pdf-to-txt
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** TXT file (blob)

#### PDF to JPG
```http
POST /api/convert/pdf-to-jpg
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** Error (requires pdf-poppler)

#### PDF to PNG
```http
POST /api/convert/pdf-to-png
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** Error (requires pdf-poppler)

#### PDF to URL
```http
POST /api/convert/pdf-to-url
Content-Type: multipart/form-data

Body: pdf (file)
```
**Response:** JSON with shareable URL
```json
{
  "url": "http://localhost:5000/api/convert/share/abc123",
  "fileId": "abc123",
  "message": "PDF uploaded successfully. Share this URL to download the file."
}
```

#### Share PDF
```http
GET /api/convert/share/:id
```
**Response:** PDF file (blob)

## Image Routes (`/api/image`)

### Convert Format
```http
POST /api/image/convert
Content-Type: multipart/form-data

Body:
  - image (file)
  - format (string): "jpg", "png", "webp", "gif", "bmp"
```
**Response:** Image file (blob)

### Resize Image
```http
POST /api/image/resize
Content-Type: multipart/form-data

Body:
  - image (file)
  - width (number)
  - height (number)
  - maintainAspectRatio (boolean)
```
**Response:** Image file (blob)

### Image to PDF
```http
POST /api/image/to-pdf
Content-Type: multipart/form-data

Body: image (file)
```
**Response:** PDF file (blob)

### Compress Image
```http
POST /api/image/compress
Content-Type: multipart/form-data

Body:
  - image (file)
  - quality (number): 1-100
```
**Response:** Image file (blob)

## Frontend Integration Example

```javascript
// Example: Split PDF
const formData = new FormData();
formData.append('pdf', fileInput.files[0]);

fetch('http://localhost:5000/api/pdf/split', {
  method: 'POST',
  body: formData
})
.then(res => res.blob())
.then(blob => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'split-pages.zip';
  a.click();
  URL.revokeObjectURL(url);
})
.catch(error => console.error('Error:', error));
```

## Error Responses

All endpoints return errors in this format:
```json
{
  "error": "Error message here"
}
```

Common HTTP status codes:
- `200`: Success
- `400`: Bad Request (missing file, invalid parameters)
- `500`: Internal Server Error
- `501`: Not Implemented (feature requires additional libraries)

## Notes

1. **File Size Limits**: Maximum 50MB per file
2. **File Cleanup**: All uploaded files are automatically deleted after processing
3. **ZIP Files**: Multiple PDF operations return ZIP files when appropriate
4. **OCR**: Works best with text-based PDFs. Scanned PDFs require pdf-poppler for image conversion first
5. **Password Protection**: Basic implementation - full encryption requires additional libraries
6. **File Sharing**: Files expire after 24 hours (in-memory storage)

