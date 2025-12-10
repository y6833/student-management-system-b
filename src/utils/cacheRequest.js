/**
 * 带缓存的请求工具
 * 结合axios和缓存工具，提供自动缓存的请求功能
 */

import request from './request'
import { getCache, setCache, removeCache } from './cache'
import logger from './logger'

/**
 * 带缓存的GET请求
 * @param {string} url 请求URL
 * @param {Object} params 请求参数
 * @param {Object} options 选项
 * @param {boolean} options.useCache 是否使用缓存，默认true
 * @param {number} options.cacheTTL 缓存时间（毫秒），默认5分钟
 * @param {boolean} options.forceRefresh 强制刷新，忽略缓存
 * @returns {Promise} 请求结果
 */
export async function getWithCache(url, params = {}, options = {}) {
  const {
    useCache = true,
    cacheTTL = 5 * 60 * 1000,
    forceRefresh = false
  } = options

  // 如果使用缓存且不强制刷新，先检查缓存
  if (useCache && !forceRefresh) {
    const cached = getCache(url, params, { ttl: cacheTTL })
    if (cached !== null) {
      logger.debug(`使用缓存数据: ${url}`, params)
      return Promise.resolve({ data: cached, fromCache: true })
    }
  }

  // 发起请求
  try {
    const response = await request.get(url, { params })
    const data = response.data

    // 缓存结果
    if (useCache && data) {
      setCache(url, params, data, { ttl: cacheTTL })
      logger.debug(`缓存请求结果: ${url}`, params)
    }

    return { data, fromCache: false }
  } catch (error) {
    logger.error(`请求失败: ${url}`, error)
    throw error
  }
}

/**
 * 清除指定请求的缓存
 * @param {string} url 请求URL
 * @param {Object} params 请求参数
 */
export function clearRequestCache(url, params = {}) {
  removeCache(url, params)
  logger.debug(`清除请求缓存: ${url}`, params)
}

/**
 * 创建带缓存的请求函数
 * @param {string} url 请求URL
 * @param {Object} defaultOptions 默认选项
 * @returns {Function} 请求函数
 */
export function createCachedRequest(url, defaultOptions = {}) {
  return async (params = {}, options = {}) => {
    return getWithCache(url, params, { ...defaultOptions, ...options })
  }
}

export default {
  getWithCache,
  clearRequestCache,
  createCachedRequest
}

