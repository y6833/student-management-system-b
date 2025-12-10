/**
 * 请求缓存工具类
 * 提供内存缓存和持久化缓存功能
 */

import logger from './logger'
import { getStorage, setStorage } from './storage'

/**
 * 内存缓存存储
 */
const memoryCache = new Map()

/**
 * 缓存项数据结构
 */
class CacheItem {
  constructor(data, ttl = 0) {
    this.data = data
    this.timestamp = Date.now()
    this.ttl = ttl // 缓存时间（毫秒），0表示永久缓存
  }

  /**
   * 检查缓存是否过期
   */
  isExpired() {
    if (this.ttl === 0) {
      return false
    }
    return Date.now() - this.timestamp > this.ttl
  }
}

/**
 * 缓存配置
 */
const defaultConfig = {
  ttl: 5 * 60 * 1000, // 默认缓存时间：5分钟
  useMemory: true, // 使用内存缓存
  useStorage: false, // 使用localStorage缓存
  storageKey: 'api_cache', // localStorage key前缀
  maxSize: 100 // 最大缓存项数量
}

/**
 * 生成缓存key
 * @param {string} url 请求URL
 * @param {Object} params 请求参数
 * @returns {string} 缓存key
 */
function generateCacheKey(url, params = {}) {
  const paramsStr = JSON.stringify(params)
  return `${url}?${paramsStr}`
}

/**
 * 清理过期缓存
 */
function cleanExpiredCache() {
  for (const [key, item] of memoryCache.entries()) {
    if (item.isExpired()) {
      memoryCache.delete(key)
    }
  }
}

/**
 * 限制缓存大小
 */
function limitCacheSize() {
  if (memoryCache.size > defaultConfig.maxSize) {
    // 删除最旧的缓存项
    const entries = Array.from(memoryCache.entries())
    entries.sort((a, b) => a[1].timestamp - b[1].timestamp)

    const toDelete = entries.slice(0, memoryCache.size - defaultConfig.maxSize)
    toDelete.forEach(([key]) => memoryCache.delete(key))

    logger.debug(`清理缓存，删除 ${toDelete.length} 个旧缓存项`)
  }
}

/**
 * 获取缓存
 * @param {string} url 请求URL
 * @param {Object} params 请求参数
 * @param {Object} config 缓存配置
 * @returns {any|null} 缓存的数据，如果不存在或过期则返回null
 */
export function getCache(url, params = {}, config = {}) {
  const cacheConfig = { ...defaultConfig, ...config }
  const key = generateCacheKey(url, params)

  // 检查内存缓存
  if (cacheConfig.useMemory) {
    const item = memoryCache.get(key)
    if (item) {
      if (item.isExpired()) {
        memoryCache.delete(key)
        logger.debug(`缓存已过期: ${key}`)
        return null
      }
      logger.debug(`从内存缓存获取: ${key}`)
      return item.data
    }
  }

  // 检查localStorage缓存
  if (cacheConfig.useStorage) {
    try {
      const storageKey = `${cacheConfig.storageKey}_${key}`
      const cached = getStorage(storageKey)

      if (cached && cached.timestamp) {
        const item = new CacheItem(cached.data, cached.ttl || cacheConfig.ttl)

        if (!item.isExpired()) {
          logger.debug(`从localStorage缓存获取: ${key}`)

          // 同步到内存缓存
          if (cacheConfig.useMemory) {
            memoryCache.set(key, item)
          }

          return item.data
        } else {
          // 删除过期缓存
          const { removeStorage } = require('./storage')
          removeStorage(storageKey)
        }
      }
    } catch (error) {
      logger.error('读取localStorage缓存失败', error)
    }
  }

  return null
}

/**
 * 设置缓存
 * @param {string} url 请求URL
 * @param {Object} params 请求参数
 * @param {any} data 要缓存的数据
 * @param {Object} config 缓存配置
 */
export function setCache(url, params = {}, data, config = {}) {
  const cacheConfig = { ...defaultConfig, ...config }
  const key = generateCacheKey(url, params)
  const item = new CacheItem(data, cacheConfig.ttl)

  // 保存到内存缓存
  if (cacheConfig.useMemory) {
    memoryCache.set(key, item)
    limitCacheSize()
    logger.debug(`设置内存缓存: ${key}`)
  }

  // 保存到localStorage
  if (cacheConfig.useStorage) {
    try {
      const storageKey = `${cacheConfig.storageKey}_${key}`
      setStorage(storageKey, {
        data: item.data,
        timestamp: item.timestamp,
        ttl: item.ttl
      })
      logger.debug(`设置localStorage缓存: ${key}`)
    } catch (error) {
      logger.error('设置localStorage缓存失败', error)
    }
  }
}

/**
 * 删除缓存
 * @param {string} url 请求URL
 * @param {Object} params 请求参数
 * @param {Object} config 缓存配置
 */
export function removeCache(url, params = {}, config = {}) {
  const cacheConfig = { ...defaultConfig, ...config }
  const key = generateCacheKey(url, params)

  // 删除内存缓存
  if (cacheConfig.useMemory) {
    memoryCache.delete(key)
    logger.debug(`删除内存缓存: ${key}`)
  }

  // 删除localStorage缓存
  if (cacheConfig.useStorage) {
    try {
      const storageKey = `${cacheConfig.storageKey}_${key}`
      const { removeStorage } = require('./storage')
      removeStorage(storageKey)
      logger.debug(`删除localStorage缓存: ${key}`)
    } catch (error) {
      logger.error('删除localStorage缓存失败', error)
    }
  }
}

/**
 * 清空所有缓存
 * @param {Object} config 缓存配置
 */
export function clearCache(config = {}) {
  const cacheConfig = { ...defaultConfig, ...config }

  // 清空内存缓存
  if (cacheConfig.useMemory) {
    memoryCache.clear()
    logger.debug('清空内存缓存')
  }

  // 清空localStorage缓存
  if (cacheConfig.useStorage) {
    try {
      // 删除所有以storageKey开头的缓存
      const keys = Object.keys(localStorage)
      const prefix = cacheConfig.storageKey + '_'
      keys.forEach(key => {
        if (key.startsWith(prefix)) {
          localStorage.removeItem(key)
        }
      })
      logger.debug('清空localStorage缓存')
    } catch (error) {
      logger.error('清空localStorage缓存失败', error)
    }
  }
}

/**
 * 获取缓存统计信息
 * @returns {Object} 缓存统计信息
 */
export function getCacheStats() {
  let expiredCount = 0
  memoryCache.forEach(item => {
    if (item.isExpired()) {
      expiredCount++
    }
  })

  return {
    total: memoryCache.size,
    expired: expiredCount,
    valid: memoryCache.size - expiredCount
  }
}

// 定期清理过期缓存（每10分钟）
setInterval(() => {
  cleanExpiredCache()
}, 10 * 60 * 1000)

export default {
  getCache,
  setCache,
  removeCache,
  clearCache,
  getCacheStats,
  generateCacheKey
}

