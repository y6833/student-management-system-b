import axios from 'axios'
import ElementUI from 'element-ui'
import { safeJsonParse } from '@/utils/jsonUtils'
import logger from '@/utils/logger'
import { setupRetryInterceptor, retryConfig } from '@/utils/retryHandler'
import { handle401Error, getToken, clearToken } from '@/utils/tokenManager'

// 创建axios实例
const request = axios.create({
  baseURL: process.env.VUE_APP_BASE_URL || 'http://localhost:9001/sms', // 设置请求的baseURL
  timeout: parseInt(process.env.VUE_APP_TIMEOUT) || 10000 // 请求超时时间
})

/**
 * 处理401错误，尝试刷新token
 */
async function handle401ErrorCase(error, message) {
  const originalRequest = error.config

  // 如果是刷新token的请求失败，直接跳转登录
  if (originalRequest.url && originalRequest.url.includes('/refresh')) {
    ElementUI.Message({
      message: message || '登录已过期，请重新登录',
      type: 'error'
    })
    clearToken()
    setTimeout(() => {
      window.location.href = '/login'
    }, 1000)
    return Promise.reject(error)
  }

  // 如果已经重试过，直接跳转登录
  if (originalRequest._retry) {
    ElementUI.Message({
      message: message || '登录已过期，请重新登录',
      type: 'error'
    })
    clearToken()
    setTimeout(() => {
      window.location.href = '/login'
    }, 1000)
    return Promise.reject(error)
  }

  // 标记为已重试，避免无限循环
  originalRequest._retry = true

  try {
    // 使用token刷新机制
    const response = await handle401Error(() => {
      // 更新请求头中的token
      const newToken = getToken()
      if (newToken) {
        originalRequest.headers['token'] = newToken
      }
      return request(originalRequest)
    })

    // token刷新成功，返回重试后的响应
    return response
  } catch (refreshError) {
    // token刷新失败，清除token并跳转登录
    logger.error('Token刷新失败，跳转登录', refreshError)
    ElementUI.Message({
      message: '登录已过期，请重新登录',
      type: 'error'
    })
    clearToken()
    setTimeout(() => {
      window.location.href = '/login'
    }, 1000)
    return Promise.reject(refreshError)
  }
}

/**
 * 根据请求类型设置不同的超时时间
 * 可以在请求config中通过timeout字段覆盖
 */
const timeoutConfig = {
  default: 10000, // 普通请求：10秒
  upload: 300000, // 文件上传：5分钟
  download: 60000, // 文件下载：1分钟
  realtime: 5000 // 实时数据：5秒
}

// 设置请求重试拦截器（默认只对GET请求重试）
setupRetryInterceptor(request, {
  retries: 3,
  retryDelay: 1000,
  maxRetryDelay: 30000
})

// 请求拦截器
request.interceptors.request.use(
  config => {
    // 在发送请求前做一些处理，例如添加token等
    config.headers['Content-Type'] = 'application/json;charset=UTF-8'

    // 安全地获取token
    try {
      const token = getToken()
      if (token) {
        config.headers['token'] = token //设置请求头
      }
    } catch (error) {
      logger.error('获取token失败', error)
    }

    // 根据请求方法设置默认重试配置
    const method = (config.method || 'get').toLowerCase()
    if (!config.retry && retryConfig[method]) {
      config.retry = { ...retryConfig[method] }
    }

    // 文件上传等操作不重试
    if (config.upload || config.responseType === 'blob') {
      config.__noRetry = true
    }

    // 根据请求类型设置超时时间
    if (!config.timeout) {
      if (config.upload) {
        config.timeout = timeoutConfig.upload
      } else if (config.responseType === 'blob') {
        config.timeout = timeoutConfig.download
      } else if (config.realtime) {
        config.timeout = timeoutConfig.realtime
      } else {
        config.timeout = timeoutConfig.default
      }
    }

    return config
  },
  error => {
    // 处理请求错误
    ElementUI.Message({
      message: '请求配置错误',
      type: 'error'
    })
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  response => {
    // 对响应数据做一些处理
    let res = response.data
    //返回文件 - blob类型直接返回，无需处理
    if (typeof res === 'string') {
      try {
        res = res ? safeJsonParse(res, res) : res
      } catch (error) {
        logger.error('JSON解析失败', error)
        ElementUI.Message({
          message: '响应数据格式错误',
          type: 'error'
        })
        return Promise.reject(new Error('响应数据格式错误'))
      }
    }
    //当权限验证不通过的时候给出提示
    if (res.code === '401' || res.code === 401) {
      // 401错误将在错误拦截器中统一处理（支持token刷新）
      // 这里不做处理，直接返回，让错误拦截器处理
    }
    return res
  },
  error => {
    // 处理响应错误
    if (error.response) {
      const status = error.response.status
      const message = error.response.data?.msg || error.response.data?.message

      switch (status) {
        case 401:
          // 尝试刷新token
          return handle401ErrorCase(error, message)
        case 403:
          ElementUI.Message({
            message: message || '没有权限访问该资源',
            type: 'error',
            duration: 5000
          })
          break
        case 404:
          ElementUI.Message({
            message: message || '请求的资源不存在',
            type: 'error',
            duration: 5000
          })
          break
        case 500:
          ElementUI.Message({
            message: message || '服务器内部错误',
            type: 'error',
            duration: 5000
          })
          break
        default:
          ElementUI.Message({
            message: message || `请求失败 (${status})`,
            type: 'error',
            duration: 5000
          })
      }
    } else if (error.request) {
      ElementUI.Message({
        message: '网络连接失败，请检查网络设置',
        type: 'error',
        duration: 5000
      })
    } else {
      ElementUI.Message({
        message: error.message || '请求失败',
        type: 'error',
        duration: 5000
      })
    }
    return Promise.reject(error)
  }
)

export default request
