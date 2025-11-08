// Main JavaScript for homepage interactions

let uploadedFiles = [];

document.addEventListener('DOMContentLoaded', () => {
    // Add smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add animation on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe tool cards
    document.querySelectorAll('.tool-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });

    // Initialize main upload area
    initializeMainUpload();

    // Initialize edit button
    initializeEditButton();
});

/**
 * Initialize the main upload area with drag and drop functionality
 */
function initializeMainUpload() {
    const uploadArea = document.getElementById('mainUploadArea');
    const fileInput = document.getElementById('mainFileInput');
    const uploadedFilesContainer = document.getElementById('uploadedFiles');

    if (!uploadArea || !fileInput) return;

    // Initially hide edit button
    updateEditButtonVisibility();

    // Click to upload
    uploadArea.addEventListener('click', (e) => {
        // Don't trigger if clicking on file items or edit button
        if (!e.target.closest('.file-item') && !e.target.closest('.btn-edit')) {
            fileInput.click();
        }
    });

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // Highlight drop area when item is dragged over it
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.remove('dragover');
        }, false);
    });

    // Handle dropped files
    uploadArea.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }, false);

    // Handle file input change
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFiles(e.target.files);
        }
    });

    /**
     * Handle uploaded files
     */
    function handleFiles(files) {
        Array.from(files).forEach(file => {
            // Check if file already exists
            if (!uploadedFiles.find(f => f.name === file.name && f.size === file.size)) {
                uploadedFiles.push(file);
                displayFile(file);
            }
        });
    }

    /**
     * Display a file in the uploaded files list
     */
    function displayFile(file) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.dataset.fileName = file.name;

        const fileIcon = getFileIcon(file.name);
        const fileSize = formatFileSize(file.size);

        fileItem.innerHTML = `
            <div class="file-info">
                <div class="file-icon">
                    <i class="${fileIcon}"></i>
                </div>
                <div class="file-details">
                    <div class="file-name" title="${file.name}">${escapeHtml(file.name)}</div>
                    <div class="file-size">${fileSize}</div>
                </div>
            </div>
            <button class="file-remove" data-file-name="${escapeHtml(file.name)}" data-file-size="${file.size}" title="Remove file">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Add event listener for remove button
        const removeBtn = fileItem.querySelector('.file-remove');
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFile(file.name, file.size);
        });

        uploadedFilesContainer.appendChild(fileItem);
        
        // Show edit button when files are uploaded
        updateEditButtonVisibility();
        
        // Save files to sessionStorage for use on other pages
        saveFilesToSessionStorage();
    }

    /**
     * Get appropriate icon for file type
     */
    function getFileIcon(fileName) {
        const ext = fileName.split('.').pop().toLowerCase();
        const iconMap = {
            'pdf': 'fas fa-file-pdf',
            'doc': 'fas fa-file-word',
            'docx': 'fas fa-file-word',
            'xls': 'fas fa-file-excel',
            'xlsx': 'fas fa-file-excel',
            'ppt': 'fas fa-file-powerpoint',
            'pptx': 'fas fa-file-powerpoint',
            'jpg': 'fas fa-file-image',
            'jpeg': 'fas fa-file-image',
            'png': 'fas fa-file-image',
            'gif': 'fas fa-file-image',
            'txt': 'fas fa-file-alt',
            'zip': 'fas fa-file-archive',
            'rar': 'fas fa-file-archive'
        };
        return iconMap[ext] || 'fas fa-file';
    }

    /**
     * Format file size
     */
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Remove a file from the uploaded files list
 */
function removeFile(fileName, fileSize) {
    uploadedFiles = uploadedFiles.filter(f => !(f.name === fileName && f.size === fileSize));
    // Find and remove the file item
    const fileItems = document.querySelectorAll('.file-item');
    fileItems.forEach(item => {
        const itemFileName = item.dataset.fileName;
        if (itemFileName === fileName) {
            item.remove();
        }
    });
    
    // Update edit button visibility
    updateEditButtonVisibility();
    
    // Update sessionStorage when files are removed
    saveFilesToSessionStorage();
}

/**
 * Update edit button visibility based on uploaded files
 */
function updateEditButtonVisibility() {
    const editButton = document.getElementById('editButton');
    if (editButton) {
        if (uploadedFiles.length > 0) {
            editButton.style.display = 'flex';
        } else {
            editButton.style.display = 'none';
        }
    }
}

/**
 * Save uploaded files to sessionStorage
 */
function saveFilesToSessionStorage() {
    const filesData = uploadedFiles.map(file => ({
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified
    }));
    sessionStorage.setItem('uploadedFiles', JSON.stringify(filesData));
    sessionStorage.setItem('hasUploadedFiles', 'true');
}

/**
 * Load files from sessionStorage (for use on other pages)
 */
function loadFilesFromSessionStorage() {
    const filesData = sessionStorage.getItem('uploadedFiles');
    if (filesData) {
        return JSON.parse(filesData);
    }
    return null;
}

/**
 * Navigate to tool with uploaded files
 */
function navigateToTool(toolUrl) {
    // Save current files to sessionStorage before redirecting
    saveFilesToSessionStorage();
    // Add a flag to indicate files were uploaded from homepage
    sessionStorage.setItem('fromHomepage', 'true');
    // Redirect to the tool page
    window.location.href = toolUrl;
}

/**
 * Initialize the Edit button functionality
 */
function initializeEditButton() {
    const editButton = document.getElementById('editButton');
    const editToolsSection = document.getElementById('editToolsSection');

    if (!editButton || !editToolsSection) return;

    editButton.addEventListener('click', () => {
        // Toggle the edit tools section
        if (editToolsSection.style.display === 'none') {
            editToolsSection.style.display = 'block';
            // Smooth scroll to the tools section
            editToolsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            editToolsSection.style.display = 'none';
        }
    });
    
    // Initialize tool card click handlers
    initializeToolCards();
}

/**
 * Initialize tool card click handlers
 */
function initializeToolCards() {
    const toolCards = document.querySelectorAll('.edit-tools-section .tool-card');
    toolCards.forEach(card => {
        // Add click event listener
        card.addEventListener('click', function() {
            // Get the URL from data attribute
            const toolUrl = card.getAttribute('data-tool-url');
            
            if (toolUrl) {
                // Check if files are uploaded
                if (uploadedFiles.length === 0) {
                    alert('Please upload files first before selecting a tool.');
                    return;
                }
                
                // Navigate to the tool with uploaded files
                navigateToTool(toolUrl);
            }
        });
    });
}

