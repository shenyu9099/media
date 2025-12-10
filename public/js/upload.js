// Upload Page JavaScript

let selectedFile = null;

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('fileInput');
    const uploadForm = document.getElementById('uploadForm');
    
    // File input change handler
    fileInput.addEventListener('change', handleFileSelect);
    
    // Form submit handler
    uploadForm.addEventListener('submit', handleUpload);
});

// Handle file selection
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        validateAndPreviewFile(file);
    }
}

// Drag and drop handlers
function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    document.getElementById('uploadArea').classList.add('drag-over');
}

function handleDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    document.getElementById('uploadArea').classList.remove('drag-over');
}

function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    document.getElementById('uploadArea').classList.remove('drag-over');
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        document.getElementById('fileInput').files = files;
        validateAndPreviewFile(file);
    }
}

// Validate and preview file
function validateAndPreviewFile(file) {
    // Check file size (50MB max)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
        showAlert('File size exceeds 50MB limit. Please choose a smaller file.', 'danger');
        clearFile();
        return;
    }
    
    // Check file type
    const validTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'video/mp4', 'video/avi', 'video/mov', 'video/quicktime'
    ];
    
    if (!validTypes.includes(file.type)) {
        showAlert('Invalid file type. Please upload an image or video file.', 'danger');
        clearFile();
        return;
    }
    
    selectedFile = file;
    
    // Show file info
    document.getElementById('fileName').textContent = file.name;
    document.getElementById('fileSize').textContent = formatFileSize(file.size);
    document.getElementById('filePreview').style.display = 'block';
    
    // Show preview
    const reader = new FileReader();
    const previewContainer = document.getElementById('imagePreview');
    
    reader.onload = function(e) {
        if (file.type.startsWith('image/')) {
            previewContainer.innerHTML = `
                <img src="${e.target.result}" alt="Preview" class="img-fluid rounded">
            `;
        } else if (file.type.startsWith('video/')) {
            previewContainer.innerHTML = `
                <video controls class="img-fluid rounded">
                    <source src="${e.target.result}" type="${file.type}">
                    Your browser does not support the video tag.
                </video>
            `;
        }
    };
    
    reader.readAsDataURL(file);
}

// Clear file selection
function clearFile() {
    selectedFile = null;
    document.getElementById('fileInput').value = '';
    document.getElementById('filePreview').style.display = 'none';
    document.getElementById('imagePreview').innerHTML = '';
}

// Handle form upload
async function handleUpload(event) {
    event.preventDefault();
    
    if (!selectedFile) {
        showAlert('Please select a file to upload.', 'warning');
        return;
    }
    
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const tags = document.getElementById('tags').value.trim();
    
    if (!title) {
        showAlert('Please enter a title for your media.', 'warning');
        return;
    }
    
    // Check if user is logged in
    if (!isLoggedIn()) {
        showAlert('Please login to upload files.', 'danger');
        window.location.href = 'login.html';
        return;
    }
    
    // Show progress
    document.getElementById('uploadProgress').style.display = 'block';
    document.getElementById('uploadBtn').disabled = true;
    
    try {
        // Simulate progress (since we can't track real progress with fetch)
        simulateProgress();
        
        // Upload file using Logic Apps API (file will be converted to base64)
        const response = await uploadMedia(selectedFile, title, description, tags);
        
        // Success
        document.getElementById('progressBar').style.width = '100%';
        document.getElementById('progressBar').textContent = '100%';
        document.getElementById('uploadStatus').textContent = 'Upload complete!';
        
        showAlert(
            `<i class="bi bi-check-circle"></i> File uploaded successfully! 
            <a href="gallery.html" class="alert-link">View in gallery</a>`,
            'success'
        );
        
        // Reset form after 2 seconds
        setTimeout(() => {
            resetForm();
        }, 2000);
        
    } catch (error) {
        console.error('Upload error:', error);
        showAlert(
            'Upload failed: ' + error.message + '. Please try again.',
            'danger'
        );
        document.getElementById('uploadBtn').disabled = false;
        document.getElementById('uploadProgress').style.display = 'none';
    }
}

// Simulate upload progress
function simulateProgress() {
    let progress = 0;
    const progressBar = document.getElementById('progressBar');
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 90) {
            clearInterval(interval);
            progress = 90;
        }
        progressBar.style.width = progress + '%';
        progressBar.textContent = Math.round(progress) + '%';
    }, 200);
}

// Reset form
function resetForm() {
    document.getElementById('uploadForm').reset();
    clearFile();
    document.getElementById('uploadProgress').style.display = 'none';
    document.getElementById('progressBar').style.width = '0%';
    document.getElementById('progressBar').textContent = '0%';
    document.getElementById('uploadBtn').disabled = false;
    document.getElementById('uploadStatus').textContent = 'Uploading...';
}

