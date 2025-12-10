/**
 * 请求重试处理工具
 * 支持指数退避算法和自定义重试逻辑
 */

import logger from './logger'

/**
 * 默认重试配置
 */
const defaultConfig = {
  retries: 3, // 最大重试次数
  retryDelay: 1000, // 初始重试延迟（毫秒）
  maxRetryDelay: 30000, // 最大重试延迟（毫秒）
  retryCondition: null, // 自定义重试条件函数
  onRetry: null // 重试回调函数
}

/**
 * 判断是否需要重试
 * @param {Error} error 错误对象
 * @param {Object} config 重试配置
 * @returns {boolean} 是否需要重试
 */
function shouldRetry(error, config) {
  // 如果有自定义重试条件，使用自定义条件
  if (config.retryCondition) {
    return config.retryCondition(error)
  }

  // 网络错误或超时，可以重试
  if (!error.response) {
    return true
  }

  const status = error.response.status

  // 以下状态码可以重试
  const retryableStatuses = [
    408, // Request Timeout
    429, // Too Many Requests
    500, // Internal Server Error
    502, // Bad Gateway
    503, // Service Unavailable
    504 // Gateway Timeout
  ]

  return retryableStatuses.includes(status)
}

/**
 * 计算重试延迟时间（指数退避）
 * @param {number} attempt 当前重试次数（从0开始）
 * @param {Object} config 重试配置
 * @returns {number} 延迟时间（毫秒）
 */
function calculateDelay(attempt, config) {
  const delay = config.retryDelay * Math.pow(2, attempt)
  return Math.min(delay, config.maxRetryDelay)
}

/**
 * 延迟执行
 * @param {number} ms 延迟毫秒数
 * @returns {Promise}
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 请求重试包装器
 * @param {Function} requestFn 请求函数
 * @param {Object} retryConfig 重试配置
 * @returns {Promise} 请求结果
 */
export async function withRetry(requestFn, retryConfig = {}) {
  const config = { ...defaultConfig, ...retryConfig }
  let lastError = null

  for (let attempt = 0; attempt <= config.retries; attempt++) {
    try {
      const result = await requestFn()
      return result
    } catch (error) {
      lastError = error

      // 如果是最后一次尝试，直接抛出错误
      if (attempt >= config.retries) {
        logger.error(`请求失败，已达到最大重试次数 (${config.retries})`, error)
        throw error
      }

      // 判断是否需要重试
      if (!shouldRetry(error, config)) {
        logger.debug('请求失败，但不符合重试条件', error)
        throw error
      }

      // 计算延迟时间
      const delayTime = calculateDelay(attempt, config)

      logger.warn(`请求失败，${delayTime}ms后进行第 ${attempt + 1} 次重试...`, {
        attempt: attempt + 1,
        maxRetries: config.retries,
        error: error.message
      })

      // 执行重试回调
      if (config.onRetry) {
        config.onRetry(attempt + 1, error, delayTime)
      }

      // 等待后重试
      await delay(delayTime)
    }
  }

  throw lastError
}

/**
 * 为axios请求创建重试拦截器
 * @param {Object} axiosInstance axios实例
 * @param {Object} retryConfig 重试配置
 */
export function setupRetryInterceptor(axiosInstance, retryConfig = {}) {
  axiosInstance.interceptors.response.use(
    response => response,
    async error => {
      const config = error.config

      // 如果请求已经配置了不重试，直接抛出错误
      if (config.__retry === false || config.__noRetry === true) {
        return Promise.reject(error)
      }

      // 获取请求的重试配置（可以针对特定请求配置）
      const requestRetryConfig = config.retry || retryConfig

      // 如果请求没有配置重试，使用默认配置
      const retryOptions = {
        ...defaultConfig,
        ...requestRetryConfig
      }

      // 初始化重试次数
      config.__retryCount = config.__retryCount || 0

      // 判断是否需要重试
      if (config.__retryCount < retryOptions.retries && shouldRetry(error, retryOptions)) {
        config.__retryCount += 1

        const delayTime = calculateDelay(config.__retryCount - 1, retryOptions)

        logger.warn(`请求重试 ${config.__retryCount}/${retryOptions.retries}: ${config.url}`, {
          delay: delayTime,
          error: error.message
        })

        // 延迟后重试
        await delay(delayTime)

        // 重试请求
        return axiosInstance(config)
      }

      // 不再重试，直接抛出错误
      return Promise.reject(error)
    }
  )
}

/**
 * 为特定请求添加重试配置
 * 使用方法：在请求config中添加 retry: { retries: 3 }
 *
 * @example
 * request.get('/api/data', {
 *   retry: {
 *     retries: 3,
 *     retryDelay: 1000
 *   }
 * })
 */
export const retryConfig = {
  // 针对GET请求的默认重试配置
  get: {
    retries: 3,
    retryDelay: 1000
  },
  // 针对POST请求的默认重试配置（通常不重试）
  post: {
    retries: 0,
    retryDelay: 1000
  },
  // 针对PUT/PATCH请求的默认重试配置（通常不重试）
  put: {
    retries: 0,
    retryDelay: 1000
  },
  // 针对DELETE请求的默认重试配置（通常不重试）
  delete: {
    retries: 0,
    retryDelay: 1000
  }
}

export default {
  withRetry,
  setupRetryInterceptor,
  retryConfig,
  shouldRetry,
  calculateDelay
}

