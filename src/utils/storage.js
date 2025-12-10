/**
 * localStorage 工具类
 * 提供安全的数据存储和读取方法
 */

/**
 * 安全地存储数据到localStorage
 * @param {string} key 键名
 * @param {any} value 值（会自动转换为JSON字符串）
 * @returns {boolean} 是否成功
 */
export function setStorage(key, value) {
  try {
    const stringValue = JSON.stringify(value)
    localStorage.setItem(key, stringValue)
    return true
  } catch (error) {
    const logger = require('./logger').default
    logger.error(`存储数据失败 [${key}]`, error)
    return false
  }
}

/**
 * 安全地从localStorage读取数据
 * @param {string} key 键名
 * @param {any} defaultValue 默认值（如果读取失败或不存在时返回）
 * @returns {any} 解析后的数据或默认值
 */
export function getStorage(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key)
    if (item === null) {
      return defaultValue
    }
    return JSON.parse(item)
  } catch (error) {
    const logger = require('./logger').default
    logger.error(`读取数据失败 [${key}]`, error)
    return defaultValue
  }
}

/**
 * 从localStorage删除数据
 * @param {string} key 键名
 * @returns {boolean} 是否成功
 */
export function removeStorage(key) {
  try {
    localStorage.removeItem(key)
    return true
  } catch (error) {
    const logger = require('./logger').default
    logger.error(`删除数据失败 [${key}]`, error)
    return false
  }
}

/**
 * 清空所有localStorage数据
 * @returns {boolean} 是否成功
 */
export function clearStorage() {
  try {
    localStorage.clear()
    return true
  } catch (error) {
    const logger = require('./logger').default
    logger.error('清空存储失败', error)
    return false
  }
}

/**
 * 获取用户信息（带缓存）
 */
let cachedUser = null

export function getUser() {
  if (!cachedUser) {
    cachedUser = getStorage('user', {})
  }
  return cachedUser
}

/**
 * 设置用户信息（同时更新缓存）
 */
export function setUser(user) {
  cachedUser = user
  return setStorage('user', user)
}

/**
 * 清除用户信息（同时清除缓存）
 */
export function clearUser() {
  cachedUser = null
  return removeStorage('user')
}

/**
 * 获取用户token
 */
export function getToken() {
  const user = getUser()
  return user?.token || null
}

