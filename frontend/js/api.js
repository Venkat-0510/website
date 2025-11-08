// API utility functions for communicating with backend

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Upload PDF file
 */
async function uploadPDF(file) {
    const formData = new FormData();
    formData.append('pdf', file);

    const response = await fetch(`${API_BASE_URL}/pdf/upload`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error('Failed to upload PDF');
    }

    return await response.json();
}

/**
 * Edit PDF with text, font, and color
 */
async function editPDF(file, edits) {
    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('edits', JSON.stringify(edits));

    const response = await fetch(`${API_BASE_URL}/pdf/edit`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to edit PDF');
    }

    return await response.blob();
}

/**
 * Merge multiple PDF files
 */
async function mergePDFs(files) {
    const formData = new FormData();
    files.forEach(file => {
        formData.append('pdfs', file);
    });

    const response = await fetch(`${API_BASE_URL}/pdf/merge`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to merge PDFs');
    }

    return await response.blob();
}

/**
 * Split PDF into individual pages
 */
async function splitPDF(file) {
    const formData = new FormData();
    formData.append('pdf', file);

    const response = await fetch(`${API_BASE_URL}/pdf/split`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to split PDF');
    }

    return await response.blob();
}

/**
 * Compress PDF
 */
async function compressPDF(file) {
    const formData = new FormData();
    formData.append('pdf', file);

    const response = await fetch(`${API_BASE_URL}/pdf/compress`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to compress PDF');
    }

    return await response.blob();
}

/**
 * Convert image format
 */
async function convertImageFormat(file, format) {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('format', format);

    const response = await fetch(`${API_BASE_URL}/image/convert`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to convert image');
    }

    return await response.blob();
}

/**
 * Resize image
 */
async function resizeImage(file, width, height, maintainAspectRatio = true) {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('width', width);
    formData.append('height', height);
    formData.append('maintainAspectRatio', maintainAspectRatio);

    const response = await fetch(`${API_BASE_URL}/image/resize`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to resize image');
    }

    return await response.blob();
}

/**
 * Convert image to PDF
 */
async function imageToPDF(file) {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(`${API_BASE_URL}/image/to-pdf`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to convert image to PDF');
    }

    return await response.blob();
}

/**
 * Compress image
 */
async function compressImage(file, quality = 80) {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('quality', quality);

    const response = await fetch(`${API_BASE_URL}/image/compress`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to compress image');
    }

    return await response.blob();
}

/**
 * Download file from blob
 */
function downloadFile(blob, filename) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

/**
 * Show alert message
 */
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    const container = document.querySelector('.editor-container') || document.querySelector('.container');
    container.insertBefore(alertDiv, container.firstChild);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

/**
 * Show loading spinner
 */
function showLoading(element) {
    const spinner = document.createElement('div');
    spinner.className = 'spinner';
    spinner.id = 'loading-spinner';
    element.appendChild(spinner);
}

/**
 * Hide loading spinner
 */
function hideLoading() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) {
        spinner.remove();
    }
}

