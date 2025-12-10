/**
 * JSON工具函数
 * 提供安全的JSON解析方法
 */

/**
 * 安全地解析JSON字符串
 * @param {string} jsonString JSON字符串
 * @param {any} defaultValue 解析失败时返回的默认值
 * @returns {any} 解析后的对象或默认值
 */
export function safeJsonParse(jsonString, defaultValue = null) {
  if (typeof jsonString !== 'string') {
    return jsonString || defaultValue
  }

  if (!jsonString.trim()) {
    return defaultValue
  }

  try {
    return JSON.parse(jsonString)
  } catch (error) {
    const logger = require('./logger').default
    logger.error('JSON解析失败', error)
    return defaultValue
  }
}

/**
 * 安全地序列化对象为JSON字符串
 * @param {any} obj 要序列化的对象
 * @param {string} defaultValue 序列化失败时返回的默认值
 * @returns {string} JSON字符串或默认值
 */
export function safeJsonStringify(obj, defaultValue = '{}') {
  try {
    return JSON.stringify(obj)
  } catch (error) {
    const logger = require('./logger').default
    logger.error('JSON序列化失败', error)
    return defaultValue
  }
}

