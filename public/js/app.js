// Main App JavaScript - MediaShare Platform (Logic Apps Version)

// Utility Functions
function showAlert(message, type = 'info', containerId = 'alertContainer') {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    container.appendChild(alertDiv);
    
    // Auto dismiss after 5 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function formatDate(dateString) {
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function isImageFile(filename) {
    if (!filename) return false;
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
    const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    return imageExtensions.includes(ext);
}

function isVideoFile(filename) {
    if (!filename) return false;
    const videoExtensions = ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm'];
    const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    return videoExtensions.includes(ext);
}

// API Functions - 调用 Logic Apps

// 获取所有媒体
async function getAllMedia() {
    try {
        const response = await fetch(API_ENDPOINTS.MEDIA.GET_ALL, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const result = await response.json();
        
        // 映射 blobUrl 到 url 字段，保持前端兼容性
        if (result.success && result.data) {
            result.data = result.data.map(item => ({
                ...item,
                url: item.blobUrl || item.url
            }));
        }
        
        return result;
    } catch (error) {
        console.error('Error fetching media:', error);
        throw error;
    }
}

// 根据 ID 获取媒体
async function getMediaById(id) {
    try {
        // Logic Apps 使用路径参数，URL 中的 {id} 会被替换
        const url = API_ENDPOINTS.MEDIA.GET_BY_ID.replace('%7Bid%7D', id).replace('{id}', id);
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const result = await response.json();
        
        // 映射 blobUrl 到 url 字段，保持前端兼容性
        if (result.success && result.data) {
            result.data = {
                ...result.data,
                url: result.data.blobUrl || result.data.url
            };
        }
        
        return result;
    } catch (error) {
        console.error('Error fetching media:', error);
        throw error;
    }
}

// 上传媒体
async function uploadMedia(file, title, description, tags) {
    try {
        const user = getCurrentUserFromStorage();
        if (!user) {
            throw new Error('Please login to upload files');
        }
        
        // 将文件转换为 Base64
        const fileContent = await fileToBase64(file);
        
        const response = await fetch(API_ENDPOINTS.MEDIA.CREATE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: user.id,
                username: user.username || '',
                displayName: user.displayName || user.username || 'Anonymous',
                title: title,
                description: description || '',
                tags: tags || '',
                fileName: file.name,
                fileContent: fileContent,
                contentType: file.type
            })
        });
        
        return await response.json();
    } catch (error) {
        console.error('Error uploading media:', error);
        throw error;
    }
}

// 更新媒体元数据
async function updateMedia(id, data) {
    try {
        const user = getCurrentUserFromStorage();
        if (!user) {
            throw new Error('Please login to update files');
        }
        
        const response = await fetch(API_ENDPOINTS.MEDIA.UPDATE, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: id,
                userId: user.id,
                title: data.title,
                description: data.description || '',
                tags: data.tags || ''
            })
        });
        
        return await response.json();
    } catch (error) {
        console.error('Error updating media:', error);
        throw error;
    }
}

// 删除媒体
async function deleteMediaById(id) {
    try {
        const user = getCurrentUserFromStorage();
        if (!user) {
            throw new Error('Please login to delete files');
        }
        
        const response = await fetch(API_ENDPOINTS.MEDIA.DELETE, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: id,
                userId: user.id
            })
        });
        
        return await response.json();
    } catch (error) {
        console.error('Error deleting media:', error);
        throw error;
    }
}

// 获取评论
async function getComments(mediaId) {
    try {
        // 替换 URL 中的 {mediaId} 占位符
        const url = API_ENDPOINTS.COMMENTS.GET.replace('%7BmediaId%7D', mediaId).replace('{mediaId}', mediaId);
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return await response.json();
    } catch (error) {
        console.error('Error fetching comments:', error);
        throw error;
    }
}

// 添加评论
async function addCommentToMedia(mediaId, commentText) {
    try {
        const user = getCurrentUserFromStorage();
        if (!user) {
            throw new Error('Please login to comment');
        }
        
        const response = await fetch(API_ENDPOINTS.COMMENTS.CREATE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                mediaId: mediaId,
                userId: user.id,
                author: user.displayName || user.username,
                text: commentText
            })
        });
        
        return await response.json();
    } catch (error) {
        console.error('Error creating comment:', error);
        throw error;
    }
}

// 删除评论
async function deleteCommentById(commentId, mediaId) {
    try {
        const response = await fetch(API_ENDPOINTS.COMMENTS.DELETE, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: commentId,
                mediaId: mediaId
            })
        });
        
        return await response.json();
    } catch (error) {
        console.error('Error deleting comment:', error);
        throw error;
    }
}

// 获取媒体统计（如果需要的话，可以在客户端计算）
async function getMediaStats() {
    try {
        const result = await getAllMedia();
        if (result.success && result.data) {
            const media = result.data;
            const stats = {
                total: media.length,
                images: media.filter(m => m.mimeType && m.mimeType.startsWith('image/')).length,
                videos: media.filter(m => m.mimeType && m.mimeType.startsWith('video/')).length,
                totalSize: media.reduce((sum, m) => sum + (m.fileSize || 0), 0)
            };
            return { success: true, data: stats };
        }
        return { success: false, data: { total: 0, images: 0, videos: 0, totalSize: 0 } };
    } catch (error) {
        console.error('Error fetching stats:', error);
        return { success: false, data: { total: 0, images: 0, videos: 0, totalSize: 0 } };
    }
}

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        showAlert,
        formatFileSize,
        formatDate,
        isImageFile,
        isVideoFile,
        getAllMedia,
        getMediaById,
        uploadMedia,
        updateMedia,
        deleteMediaById,
        getComments,
        addCommentToMedia,
        deleteCommentById,
        getMediaStats
    };
}
