import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 可以在这里添加认证token等
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error("API Error:", error);

    if (error.response) {
      // 服务器返回错误状态码
      const { status, data } = error.response;

      switch (status) {
        case 400:
          console.error("请求参数错误:", data.message);
          break;
        case 401:
          console.error("未授权访问");
          break;
        case 403:
          console.error("访问被拒绝");
          break;
        case 404:
          console.error("资源不存在");
          break;
        case 500:
          console.error("服务器内部错误");
          break;
        default:
          console.error("未知错误:", data.message);
      }
    } else if (error.request) {
      // 请求发送失败
      console.error("网络连接错误，请检查网络连接");
    } else {
      // 其他错误
      console.error("请求配置错误:", error.message);
    }

    return Promise.reject(error);
  }
);

export default api;
