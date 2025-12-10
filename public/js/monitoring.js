// Application Insights 监控配置
// MediaShare Platform Monitoring

const INSTRUMENTATION_KEY = 'fa14d5ff-1a13-4a71-aaca-1830f1e02b79';
const CONNECTION_STRING = 'InstrumentationKey=fa14d5ff-1a13-4a71-aaca-1830f1e02b79;IngestionEndpoint=https://francecentral-1.in.applicationinsights.azure.com/;LiveEndpoint=https://francecentral.livediagnostics.monitor.azure.com/;ApplicationId=c81e46cb-a9b0-4cd1-9352-02972f3f060e';

// Application Insights SDK 配置
const appInsightsConfig = {
    instrumentationKey: INSTRUMENTATION_KEY,
    connectionString: CONNECTION_STRING,
    disableExceptionTracking: false,
    disableAjaxTracking: false,
    enableAutoRouteTracking: true
};

// 初始化 Application Insights
let appInsights = null;

function initializeAppInsights() {
    // 加载 Application Insights SDK
    const script = document.createElement('script');
    script.src = 'https://js.monitor.azure.com/scripts/b/ai.2.min.js';
    script.onload = function() {
        // SDK 加载完成后初始化
        if (window.Microsoft && window.Microsoft.ApplicationInsights) {
            appInsights = new window.Microsoft.ApplicationInsights.ApplicationInsights({
                config: {
                    connectionString: CONNECTION_STRING,
                    enableAutoRouteTracking: true,
                    disableAjaxTracking: false,
                    disableFetchTracking: false,
                    enableCorsCorrelation: true,
                    enableRequestHeaderTracking: true,
                    enableResponseHeaderTracking: true
                }
            });
            appInsights.loadAppInsights();
            appInsights.trackPageView();
            console.log('Application Insights initialized');
        }
    };
    document.head.appendChild(script);
}

// 自定义事件追踪函数
function trackEvent(eventName, properties = {}) {
    if (appInsights) {
        appInsights.trackEvent({ name: eventName, properties: properties });
    }
    // 同时记录到控制台
    console.log(`[Event] ${eventName}`, properties);
}

// 追踪用户登录
function trackLogin(username, success) {
    trackEvent('UserLogin', {
        username: username,
        success: success,
        timestamp: new Date().toISOString()
    });
}

// 追踪用户注册
function trackRegister(username, success) {
    trackEvent('UserRegister', {
        username: username,
        success: success,
        timestamp: new Date().toISOString()
    });
}

// 追踪媒体上传
function trackMediaUpload(mediaId, fileName, fileSize, success) {
    trackEvent('MediaUpload', {
        mediaId: mediaId,
        fileName: fileName,
        fileSize: fileSize,
        success: success,
        timestamp: new Date().toISOString()
    });
}

// 追踪媒体删除
function trackMediaDelete(mediaId, success) {
    trackEvent('MediaDelete', {
        mediaId: mediaId,
        success: success,
        timestamp: new Date().toISOString()
    });
}

// 追踪媒体查看
function trackMediaView(mediaId, title) {
    trackEvent('MediaView', {
        mediaId: mediaId,
        title: title,
        timestamp: new Date().toISOString()
    });
}

// 追踪评论添加
function trackCommentAdd(mediaId, success) {
    trackEvent('CommentAdd', {
        mediaId: mediaId,
        success: success,
        timestamp: new Date().toISOString()
    });
}

// 追踪错误
function trackError(errorMessage, errorSource) {
    if (appInsights) {
        appInsights.trackException({
            exception: new Error(errorMessage),
            properties: {
                source: errorSource,
                timestamp: new Date().toISOString()
            }
        });
    }
    console.error(`[Error] ${errorSource}: ${errorMessage}`);
}

// 追踪 API 调用
function trackApiCall(apiName, method, success, duration) {
    trackEvent('ApiCall', {
        apiName: apiName,
        method: method,
        success: success,
        duration: duration,
        timestamp: new Date().toISOString()
    });
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeAppInsights();
    
    // 追踪页面访问
    const pageName = document.title || window.location.pathname;
    trackEvent('PageView', {
        page: pageName,
        url: window.location.href,
        timestamp: new Date().toISOString()
    });
});

// 全局错误捕获
window.onerror = function(message, source, lineno, colno, error) {
    trackError(message, `${source}:${lineno}:${colno}`);
    return false;
};

// Promise 错误捕获
window.addEventListener('unhandledrejection', function(event) {
    trackError(event.reason?.message || 'Unhandled Promise Rejection', 'Promise');
});

// 导出函数
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        trackEvent,
        trackLogin,
        trackRegister,
        trackMediaUpload,
        trackMediaDelete,
        trackMediaView,
        trackCommentAdd,
        trackError,
        trackApiCall
    };
}

