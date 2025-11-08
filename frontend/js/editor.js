// PDF Editor JavaScript

let currentPDFFile = null;
let currentTab = 'edit';

document.addEventListener('DOMContentLoaded', () => {
    initializeTabs();
    initializeFileUpload();
    initializeEditForm();
    initializeMergeForm();
    initializeSplitForm();
});

/**
 * Initialize tab switching
 */
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.dataset.tab;
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    currentTab = tabName;

    // Update buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Update content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.dataset.tab === tabName);
    });
}

/**
 * Initialize file upload area
 */
function initializeFileUpload() {
    const uploadAreas = document.querySelectorAll('.upload-area');
    const fileInputs = document.querySelectorAll('input[type="file"]');

    uploadAreas.forEach((area, index) => {
        const fileInput = fileInputs[index];
        if (!fileInput) return;

        // Click to upload
        area.addEventListener('click', () => fileInput.click());

        // Drag and drop
        area.addEventListener('dragover', (e) => {
            e.preventDefault();
            area.classList.add('dragover');
        });

        area.addEventListener('dragleave', () => {
            area.classList.remove('dragover');
        });

        area.addEventListener('drop', (e) => {
            e.preventDefault();
            area.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleFileSelect(files[0], fileInput);
            }
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileSelect(e.target.files[0], fileInput);
            }
        });
    });
}

function handleFileSelect(file, input) {
    if (currentTab === 'merge') {
        // For merge, allow multiple files
        if (!input.multiple) {
            input.setAttribute('multiple', '');
        }
        return;
    }

    if (file.type !== 'application/pdf') {
        showAlert('Please select a PDF file', 'error');
        return;
    }

    currentPDFFile = file;
    const container = input.closest('.editor-card') || input.closest('.tab-content');
    if (container) {
        displayFileInfo(file, container);
    }
}

function displayFileInfo(file, container) {
    const fileInfo = container.querySelector('.file-info') || document.createElement('div');
    fileInfo.className = 'file-info';
    fileInfo.innerHTML = `
        <p><strong>File:</strong> ${file.name}</p>
        <p><strong>Size:</strong> ${(file.size / 1024 / 1024).toFixed(2)} MB</p>
        <p><strong>Type:</strong> ${file.type}</p>
    `;
    container.appendChild(fileInfo);

    const uploadArea = container.querySelector('.upload-area');
    if (uploadArea) {
        uploadArea.classList.add('has-file');
        uploadArea.querySelector('.upload-text').textContent = 'File selected! Click to change.';
    }
}

/**
 * Initialize edit PDF form
 */
function initializeEditForm() {
    const form = document.getElementById('edit-pdf-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const fileInput = form.querySelector('input[type="file"]');
        const file = fileInput.files[0] || currentPDFFile;

        if (!file) {
            showAlert('Please select a PDF file first', 'error');
            return;
        }

        const formData = new FormData(form);
        const edits = {
            text: formData.get('text'),
            x: parseInt(formData.get('x')) || 50,
            y: parseInt(formData.get('y')) || 50,
            fontSize: parseInt(formData.get('fontSize')) || 12,
            font: formData.get('font') || 'Helvetica',
            color: hexToRgb(formData.get('color') || '#000000')
        };

        try {
            showLoading(form);
            const blob = await editPDF(file, edits);
            downloadFile(blob, `edited-${file.name}`);
            showAlert('PDF edited successfully!', 'success');
        } catch (error) {
            showAlert(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
}

/**
 * Initialize merge PDFs form
 */
function initializeMergeForm() {
    const form = document.getElementById('merge-pdf-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const fileInput = form.querySelector('input[type="file"]');
        if (!fileInput.files || fileInput.files.length < 2) {
            showAlert('Please select at least 2 PDF files to merge', 'error');
            return;
        }

        try {
            showLoading(form);
            const files = Array.from(fileInput.files);
            const blob = await mergePDFs(files);
            downloadFile(blob, 'merged.pdf');
            showAlert('PDFs merged successfully!', 'success');
        } catch (error) {
            showAlert(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
}

/**
 * Initialize split PDF form
 */
function initializeSplitForm() {
    const form = document.getElementById('split-pdf-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const fileInput = form.querySelector('input[type="file"]');
        const file = fileInput.files[0] || currentPDFFile;

        if (!file) {
            showAlert('Please select a PDF file first', 'error');
            return;
        }

        try {
            showLoading(form);
            const blob = await splitPDF(file);
            downloadFile(blob, `page-1-${file.name}`);
            showAlert('PDF split successfully! First page downloaded.', 'success');
        } catch (error) {
            showAlert(error.message, 'error');
        } finally {
            hideLoading();
        }
    });
}

/**
 * Convert hex color to RGB
 */
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16) / 255,
        g: parseInt(result[2], 16) / 255,
        b: parseInt(result[3], 16) / 255
    } : { r: 0, g: 0, b: 0 };
}

