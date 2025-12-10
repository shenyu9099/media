// Gallery Page JavaScript

let allMedia = [];
let currentFilter = 'all';
let currentMediaId = null;
let myLibraryMode = false;
let currentUser = null;

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're in "My Library" mode
    const urlParams = new URLSearchParams(window.location.search);
    myLibraryMode = urlParams.get('myLibrary') === 'true';
    
    // Get current user if in My Library mode
    if (myLibraryMode) {
        currentUser = getCurrentUser(); // 使用 config.js 中的同步函数
        if (!currentUser) {
            alert('Please login to view your library');
            window.location.href = 'login.html';
            return;
        }
        // Update page header
        const pageHeader = document.querySelector('.page-header h1');
        const pageDescription = document.querySelector('.page-header p');
        if (pageHeader) pageHeader.textContent = 'My Library';
        if (pageDescription) pageDescription.textContent = 'Manage your uploaded photos and videos';
    }
    
    loadGallery();
    setupFilters();
    setupSearch();
});

// Load gallery
async function loadGallery() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    const galleryGrid = document.getElementById('galleryGrid');
    const emptyState = document.getElementById('emptyState');
    
    try {
        loadingSpinner.style.display = 'block';
        galleryGrid.style.display = 'none';
        emptyState.style.display = 'none';
        
        // Fetch media from API
        const response = await getAllMedia();
        let mediaList = response.data || [];
        
        // Filter by current user if in My Library mode
        if (myLibraryMode && currentUser) {
            mediaList = mediaList.filter(media => media.userId === currentUser.id);
            
            // Update empty state message for My Library
            const emptyStateTitle = document.querySelector('#emptyState h3');
            const emptyStateText = document.querySelector('#emptyState p');
            if (emptyStateTitle) emptyStateTitle.textContent = "You haven't uploaded anything yet";
            if (emptyStateText) emptyStateText.textContent = 'Start by uploading your first photo or video';
        }
        
        allMedia = mediaList;
        
        if (allMedia.length === 0) {
            emptyState.style.display = 'block';
        } else {
            displayMedia(allMedia);
            galleryGrid.style.display = 'flex';
        }
        
    } catch (error) {
        console.error('Error loading gallery:', error);
        showAlert('Failed to load media files: ' + error.message, 'danger');
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

// Display media in gallery
function displayMedia(mediaArray) {
    const galleryGrid = document.getElementById('galleryGrid');
    galleryGrid.innerHTML = '';
    
    if (mediaArray.length === 0) {
        document.getElementById('emptyState').style.display = 'block';
        return;
    }
    
    document.getElementById('emptyState').style.display = 'none';
    
    mediaArray.forEach(media => {
        const col = document.createElement('div');
        col.className = 'col-md-4 col-sm-6 fade-in';
        
        const isImage = isImageFile(media.fileName);
        const mediaType = isImage ? 'Image' : 'Video';
        const mediaIcon = isImage ? 'bi-image' : 'bi-play-circle';
        
        const uploaderName = media.displayName || media.username || 'Anonymous';
        
        col.innerHTML = `
            <div class="card gallery-item" onclick="showMediaDetail('${media.id}')">
                <span class="media-badge">
                    <i class="bi ${mediaIcon}"></i> ${mediaType}
                </span>
                ${isImage 
                    ? `<img src="${media.url}" alt="${media.title}" class="card-img-top">` 
                    : `<video src="${media.url}" class="card-img-top"></video>`
                }
                <div class="gallery-item-overlay">
                    <h6 class="mb-1">${media.title}</h6>
                    <small><i class="bi bi-person"></i> ${uploaderName}</small><br>
                    <small>${formatDate(media.uploadDate)}</small>
                </div>
            </div>
        `;
        
        galleryGrid.appendChild(col);
    });
}

// Show media detail modal
async function showMediaDetail(mediaId) {
    currentMediaId = mediaId;
    
    try {
        const response = await getMediaById(mediaId);
        const media = response.data; // 提取 data 对象
        
        // Populate modal
        document.getElementById('modalTitle').textContent = media.title;
        
        const isImage = isImageFile(media.fileName);
        const mediaContainer = document.getElementById('modalMediaContainer');
        
        if (isImage) {
            mediaContainer.innerHTML = `
                <img src="${media.url}" alt="${media.title}" class="img-fluid rounded">
            `;
        } else {
            mediaContainer.innerHTML = `
                <video controls class="img-fluid rounded">
                    <source src="${media.url}">
                    Your browser does not support the video tag.
                </video>
            `;
        }
        
        document.getElementById('modalDescription').textContent = media.description || 'No description';
        document.getElementById('modalTags').textContent = media.tags || 'No tags';
        document.getElementById('modalDate').textContent = formatDate(media.uploadDate);
        document.getElementById('modalSize').textContent = formatFileSize(media.fileSize);
        
        // Display uploader info
        const uploaderName = media.displayName || media.username || 'Anonymous';
        const uploaderEl = document.getElementById('modalUploader');
        if (uploaderEl) {
            uploaderEl.textContent = uploaderName;
        }
        
        // Show/hide edit and delete buttons based on ownership
        const user = currentUser || getCurrentUser(); // 使用同步函数
        const editBtn = document.querySelector('#mediaModal button[onclick="editMedia()"]');
        const deleteBtn = document.querySelector('#mediaModal button[onclick="deleteMedia()"]');
        
        // In My Library mode, always show buttons (all media belongs to user)
        // Otherwise, check ownership
        if (myLibraryMode || (user && media.userId === user.id)) {
            // User is the owner, show buttons
            if (editBtn) editBtn.style.display = 'inline-block';
            if (deleteBtn) deleteBtn.style.display = 'inline-block';
        } else {
            // Not the owner, hide buttons
            if (editBtn) editBtn.style.display = 'none';
            if (deleteBtn) deleteBtn.style.display = 'none';
        }
        
        // Load comments
        await loadComments(mediaId);
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('mediaModal'));
        modal.show();
        
    } catch (error) {
        console.error('Error loading media details:', error);
        showAlert('Failed to load media details: ' + error.message, 'danger');
    }
}

// Load comments
async function loadComments(mediaId) {
    const commentsContainer = document.getElementById('commentsContainer');
    
    try {
        const response = await getComments(mediaId);
        const comments = response.data || []; // 提取 data 数组
        
        if (comments.length === 0) {
            commentsContainer.innerHTML = '<p class="text-muted">No comments yet. Be the first to comment!</p>';
            return;
        }
        
        commentsContainer.innerHTML = comments.map(comment => `
            <div class="comment-item">
                <div class="d-flex justify-content-between">
                    <span class="comment-author">${comment.author}</span>
                    <small class="comment-date">${formatDate(comment.createdAt)}</small>
                </div>
                <div class="comment-text">${comment.text}</div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading comments:', error);
        commentsContainer.innerHTML = '<p class="text-danger">Failed to load comments</p>';
    }
}

// Add comment
async function addComment() {
    const commentInput = document.getElementById('commentInput');
    const commentText = commentInput.value.trim();
    
    if (!commentText) {
        showAlert('Please enter a comment', 'warning');
        return;
    }
    
    try {
        await addCommentToMedia(currentMediaId, commentText);
        commentInput.value = '';
        await loadComments(currentMediaId);
        showAlert('Comment added successfully', 'success');
    } catch (error) {
        console.error('Error adding comment:', error);
        showAlert('Failed to add comment: ' + error.message, 'danger');
    }
}

// Edit media
function editMedia() {
    const media = allMedia.find(m => m.id === currentMediaId);
    if (!media) return;
    
    // Populate edit form
    document.getElementById('editMediaId').value = media.id;
    document.getElementById('editTitle').value = media.title;
    document.getElementById('editDescription').value = media.description || '';
    document.getElementById('editTags').value = media.tags || '';
    
    // Hide detail modal and show edit modal
    bootstrap.Modal.getInstance(document.getElementById('mediaModal')).hide();
    const editModal = new bootstrap.Modal(document.getElementById('editModal'));
    editModal.show();
}

// Save edit
async function saveEdit() {
    const mediaId = document.getElementById('editMediaId').value;
    const title = document.getElementById('editTitle').value.trim();
    const description = document.getElementById('editDescription').value.trim();
    const tags = document.getElementById('editTags').value.trim();
    
    if (!title) {
        showAlert('Title is required', 'warning');
        return;
    }
    
    try {
        await updateMedia(mediaId, { title, description, tags });
        
        showAlert('Media updated successfully', 'success');
        bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
        
        // Reload gallery
        await loadGallery();
        
    } catch (error) {
        console.error('Error updating media:', error);
        showAlert('Failed to update media: ' + error.message, 'danger');
    }
}

// Delete media
async function deleteMedia() {
    if (!confirm('Are you sure you want to delete this media? This action cannot be undone.')) {
        return;
    }
    
    try {
        await deleteMediaById(currentMediaId);
        
        showAlert('Media deleted successfully', 'success');
        bootstrap.Modal.getInstance(document.getElementById('mediaModal')).hide();
        
        // Reload gallery
        await loadGallery();
        
    } catch (error) {
        console.error('Error deleting media:', error);
        showAlert('Failed to delete media: ' + error.message, 'danger');
    }
}

// Setup filters
function setupFilters() {
    const filterButtons = document.querySelectorAll('[data-filter]');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Apply filter
            currentFilter = this.dataset.filter;
            applyFilters();
        });
    });
}

// Setup search
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    let debounceTimer;
    
    searchInput.addEventListener('input', function() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            applyFilters();
        }, 300);
    });
}

// Apply filters
function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    let filtered = allMedia;
    
    // Apply type filter
    if (currentFilter !== 'all') {
        filtered = filtered.filter(media => {
            if (currentFilter === 'image') return isImageFile(media.fileName);
            if (currentFilter === 'video') return isVideoFile(media.fileName);
            return true;
        });
    }
    
    // Apply search filter
    if (searchTerm) {
        filtered = filtered.filter(media => 
            media.title.toLowerCase().includes(searchTerm) ||
            (media.description && media.description.toLowerCase().includes(searchTerm)) ||
            (media.tags && media.tags.toLowerCase().includes(searchTerm))
        );
    }
    
    displayMedia(filtered);
}

