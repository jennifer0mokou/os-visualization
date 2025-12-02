/**
 * API配置和基础请求函数
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';

// API基础配置
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

// 创建Axios实例
export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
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
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    // 处理错误响应
    if (error.response) {
      const { status, data } = error.response;
      console.error(`API Error [${status}]:`, data);
    } else if (error.request) {
      console.error('Network Error:', error.message);
    } else {
      console.error('Request Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// 通用API响应处理
export const handleApiResponse = <T>(response: AxiosResponse): T => {
  return response.data;
};

// 错误处理
export const handleApiError = (error: any): never => {
  if (error.response) {
    const { status, data } = error.response;
    const errDetailToMsg = (data: any) => {
      if (data.type === 'missing') {
        return `缺少参数: ${data.loc.join(' -> ')}`;
      }
      if (data.type === 'type_error') {
        return `参数类型错误: ${data.loc.join(' -> ')}，期望类型为 ${data.expected_type}`;
      }
      if (data.type === 'value_error') {
        return `参数值错误: ${data.loc.join(' -> ')}，${data.msg}`;
      }
      if (data.type === 'constraint_error') {
        return `参数约束错误: ${data.loc.join(' -> ')}，${data.msg}`;
      }
      if (data instanceof Object && 'msg' in data) {
        return data.msg;
      }
      return null;
    }
    let errDetailMsg = null;
    if (data.detail) {
      const detail = data.detail;
      if (detail instanceof Array) {
        errDetailMsg = detail.map(errDetailToMsg).filter(msg => msg !== null).join('; ');
      } else {
        errDetailMsg = errDetailToMsg(detail);
      }
    }
    throw new Error(errDetailMsg || data.message || `HTTP ${status} Error`);
  } else if (error.request) {
    throw new Error('网络连接失败，请检查后端服务是否运行');
  } else {
    throw new Error(error.message || '未知错误');
  }
};

// 健康检查
export const healthCheck = async (): Promise<boolean> => {
  try {
    const response = await api.get('/health');
    return response.status === 200;
  } catch (error) {
    console.error('Health check failed:', error);
    return false;
  }
};
