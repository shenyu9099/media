// Authentication Helper Functions - Logic Apps Version
// 使用 localStorage 存储用户信息，不依赖后端 session

// 获取当前用户信息（从 localStorage）
function getCurrentUser() {
    return getCurrentUserFromStorage();
}

// 更新导航栏显示登录状态
function updateNavbar() {
    const user = getCurrentUser();
    const navbarNav = document.querySelector('#navbarNav .navbar-nav');
    
    if (!navbarNav) return;
    
    // 移除现有的登录/注册/用户链接
    const existingAuthLinks = navbarNav.querySelectorAll('.auth-link, .user-link');
    existingAuthLinks.forEach(link => link.remove());
    
    if (user) {
        // 已登录 - 显示用户名和登出按钮
        const userDropdown = document.createElement('li');
        userDropdown.className = 'nav-item dropdown user-link';
        userDropdown.innerHTML = `
            <a class="nav-link dropdown-toggle" href="#" id="userDropdown" role="button" 
               data-bs-toggle="dropdown" aria-expanded="false">
                <i class="bi bi-person-circle"></i> ${user.displayName || user.username}
            </a>
            <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
                <li><a class="dropdown-item" href="gallery.html?myLibrary=true"><i class="bi bi-collection"></i> My Library</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item" href="#" onclick="logout()"><i class="bi bi-box-arrow-right"></i> Logout</a></li>
            </ul>
        `;
        navbarNav.appendChild(userDropdown);
    } else {
        // 未登录 - 显示登录和注册链接
        const loginLink = document.createElement('li');
        loginLink.className = 'nav-item auth-link';
        loginLink.innerHTML = '<a class="nav-link" href="login.html">Login</a>';
        
        const registerLink = document.createElement('li');
        registerLink.className = 'nav-item auth-link';
        registerLink.innerHTML = '<a class="nav-link" href="register.html">Register</a>';
        
        navbarNav.appendChild(loginLink);
        navbarNav.appendChild(registerLink);
    }
}

// 用户注册
async function register(username, email, password, displayName) {
    try {
        const response = await fetch(API_ENDPOINTS.AUTH.REGISTER, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                email,
                password,
                displayName: displayName || username
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // 注册成功，保存用户信息
            saveUserToStorage(data.data);
            return { success: true, data: data.data };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('Registration error:', error);
        return { success: false, message: 'Registration failed. Please try again.' };
    }
}

// 用户登录
async function login(username, password) {
    try {
        const response = await fetch(API_ENDPOINTS.AUTH.LOGIN, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                password
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // 登录成功，保存用户信息到 localStorage
            saveUserToStorage(data.data);
            return { success: true, data: data.data };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: 'Login failed. Please try again.' };
    }
}

// 登出函数
function logout() {
    // 清除 localStorage 中的用户信息
    clearUserFromStorage();
    alert('Logged out successfully!');
    window.location.href = 'index.html';
}

// 检查页面是否需要登录
function requireLogin(redirectUrl = 'login.html') {
    const user = getCurrentUser();
    
    if (!user) {
        alert('Please login to access this page.');
        window.location.href = redirectUrl;
        return false;
    }
    
    return true;
}

// 页面加载时更新导航栏
document.addEventListener('DOMContentLoaded', () => {
    updateNavbar();
});
