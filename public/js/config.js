// API Configuration for Logic Apps
// 部署 Logic Apps 后，将下面的 URL 替换为实际的 Logic Apps HTTP 触发器 URL

const API_ENDPOINTS = {
    // 认证相关 API (SQL Database)
    AUTH: {
        REGISTER: 'https://prod-28.francecentral.logic.azure.com:443/workflows/05e7264bac224f409a1080be96ed973d/triggers/When_a_HTTP_request_is_received/paths/invoke?api-version=2016-10-01&sp=%2Ftriggers%2FWhen_a_HTTP_request_is_received%2Frun&sv=1.0&sig=ikiJIAztYeN5lesS-xbYdL2yZ_emvhfqUU4gCuzCWuM',
        LOGIN: 'https://prod-18.francecentral.logic.azure.com:443/workflows/1194348f73d240ff9f1cb14589e8c66b/triggers/When_a_HTTP_request_is_received/paths/invoke?api-version=2016-10-01&sp=%2Ftriggers%2FWhen_a_HTTP_request_is_received%2Frun&sv=1.0&sig=3_d7Ma2f1lUug0_E-csgLvQMvyKYfKaOpOSAImVScU4',
    },
    
    // 媒体相关 API (Cosmos DB + Blob Storage)
    MEDIA: {
        GET_ALL: 'https://prod-11.francecentral.logic.azure.com:443/workflows/ec2dd850c05a456c96da81d0d6f9f186/triggers/When_a_HTTP_request_is_received/paths/invoke?api-version=2016-10-01&sp=%2Ftriggers%2FWhen_a_HTTP_request_is_received%2Frun&sv=1.0&sig=qyMK3EwB6pUrZ_LtLt-CEHKfCVUPmuASNcy6Zmn4Ueo',
        GET_BY_ID: 'https://prod-22.francecentral.logic.azure.com/workflows/8c365968ab664b4abfeba7f2c095fab7/triggers/When_a_HTTP_request_is_received/paths/invoke/{id}?api-version=2016-10-01&sp=%2Ftriggers%2FWhen_a_HTTP_request_is_received%2Frun&sv=1.0&sig=lVsCDku1uph3EkVjTDbKauZdz0zuWLEvCKYVNg2melc',
        CREATE: 'https://prod-13.francecentral.logic.azure.com:443/workflows/968ecc0cecf1401b885192d859e25778/triggers/When_a_HTTP_request_is_received/paths/invoke?api-version=2016-10-01&sp=%2Ftriggers%2FWhen_a_HTTP_request_is_received%2Frun&sv=1.0&sig=CsqrZz6RI02kwvoL_qb4yNqeKecTDfUf8gWaJgnkem8',
        UPDATE: 'https://prod-06.francecentral.logic.azure.com:443/workflows/37e41a1452e64abba84ba4d80b976259/triggers/When_a_HTTP_request_is_received/paths/invoke?api-version=2016-10-01&sp=%2Ftriggers%2FWhen_a_HTTP_request_is_received%2Frun&sv=1.0&sig=SmwuCq_-EPWbAEmSqrqMcP-DAv07faYdGoguWGBawkI',
        DELETE: 'https://prod-14.francecentral.logic.azure.com:443/workflows/334dad091241471fb54fb7132c07a782/triggers/When_a_HTTP_request_is_received/paths/invoke?api-version=2016-10-01&sp=%2Ftriggers%2FWhen_a_HTTP_request_is_received%2Frun&sv=1.0&sig=dvndrwXAuK3LS7WKb--Kw-iXqn3CUP8B12qcQxKoZkw',
    },
    
    // 评论相关 API (Cosmos DB)
    COMMENTS: {
        GET: 'https://prod-01.francecentral.logic.azure.com/workflows/5a08dfe615684a6e89dc74d118edcec7/triggers/When_a_HTTP_request_is_received/paths/invoke/{mediaId}?api-version=2016-10-01&sp=%2Ftriggers%2FWhen_a_HTTP_request_is_received%2Frun&sv=1.0&sig=Esm_eWIFChQxwweZo1TlyGo7A2hFTew984dmRXVUBcM',
        CREATE: 'https://prod-10.francecentral.logic.azure.com:443/workflows/6c77dc1c5e6d45e38df7bf3eb5428b67/triggers/When_a_HTTP_request_is_received/paths/invoke?api-version=2016-10-01&sp=%2Ftriggers%2FWhen_a_HTTP_request_is_received%2Frun&sv=1.0&sig=Db1i2AYykvpRKS0WuUEdXG7vY6tV0jJrKHM81ywGSsA',
        DELETE: 'https://prod-09.francecentral.logic.azure.com:443/workflows/0096f78b612c42dc956c98c65bd8d08a/triggers/When_a_HTTP_request_is_received/paths/invoke?api-version=2016-10-01&sp=%2Ftriggers%2FWhen_a_HTTP_request_is_received%2Frun&sv=1.0&sig=FkdbE49ncjapxasGgsb-74HJOjNFczMvG_gPNfYvEUM',
    }
};

// 用户信息存储 Key
const USER_STORAGE_KEY = 'mediashare_user';

// 获取当前登录用户
function getCurrentUserFromStorage() {
    const userJson = localStorage.getItem(USER_STORAGE_KEY);
    if (userJson) {
        try {
            return JSON.parse(userJson);
        } catch (e) {
            console.error('Error parsing user data:', e);
            return null;
        }
    }
    return null;
}

// 保存用户信息到 localStorage
function saveUserToStorage(user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

// 清除用户信息
function clearUserFromStorage() {
    localStorage.removeItem(USER_STORAGE_KEY);
}

// 检查用户是否已登录
function isLoggedIn() {
    return getCurrentUserFromStorage() !== null;
}

// 文件转 Base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            // 移除 "data:image/jpeg;base64," 前缀，只保留 base64 数据
            const base64 = reader.result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = error => reject(error);
    });
}

// 导出配置
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        API_ENDPOINTS,
        USER_STORAGE_KEY,
        getCurrentUserFromStorage,
        saveUserToStorage,
        clearUserFromStorage,
        isLoggedIn,
        fileToBase64
    };
}

