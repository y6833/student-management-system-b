/**
 * Token管理工具
 * 提供Token的存储、刷新、过期检查等功能
 */

import { getUser, setUser, getStorage, setStorage } from './storage'
import { refreshToken as refreshTokenApi } from '@/api/login'
import logger from './logger'

// Token刷新锁，防止并发刷新
let isRefreshing = false
let refreshSubscribers = []

/**
 * 订阅Token刷新
 * @param {Function} cb 回调函数
 */
function subscribeTokenRefresh(cb) {
  refreshSubscribers.push(cb)
}

/**
 * 通知所有订阅者Token已刷新
 * @param {string} token 新的token
 */
function onTokenRefreshed(token) {
  refreshSubscribers.forEach(cb => cb(token))
  refreshSubscribers = []
}

/**
 * 检查token是否过期
 * @param {number} expireTime token过期时间（时间戳，毫秒）
 * @returns {boolean} 是否过期
 */
export function isTokenExpired(expireTime) {
  if (!expireTime) {
    return false // 如果没有设置过期时间，认为未过期
  }

  // 提前5分钟刷新（避免在请求过程中过期）
  const bufferTime = 5 * 60 * 1000
  return Date.now() + bufferTime >= expireTime
}

/**
 * 获取token过期时间
 * @returns {number|null} 过期时间戳（毫秒），如果不存在则返回null
 */
export function getTokenExpireTime() {
  const expireTime = getStorage('token_expire_time', null)
  return expireTime
}

/**
 * 设置token过期时间
 * @param {number} expireTime 过期时间戳（毫秒），或过期时长（秒）
 * @param {boolean} isDuration 是否为时长（秒），默认false（时间戳）
 */
export function setTokenExpireTime(expireTime, isDuration = false) {
  if (isDuration) {
    // 如果传入的是时长（秒），转换为时间戳
    expireTime = Date.now() + expireTime * 1000
  }
  setStorage('token_expire_time', expireTime)
}

/**
 * 获取refreshToken
 * @returns {string|null}
 */
export function getRefreshToken() {
  const user = getUser()
  return user?.refreshToken || getStorage('refresh_token', null)
}

/**
 * 设置refreshToken
 * @param {string} refreshToken
 */
export function setRefreshToken(refreshToken) {
  const user = getUser()
  if (user) {
    user.refreshToken = refreshToken
    setUser(user)
  }
  setStorage('refresh_token', refreshToken)
}

/**
 * 获取当前token
 * @returns {string|null}
 */
export function getToken() {
  const user = getUser()
  return user?.token || null
}

/**
 * 更新token（更新到用户信息中）
 * @param {string} token 新的token
 * @param {number} expireTime 过期时间（可选）
 */
export function updateToken(token, expireTime = null) {
  const user = getUser()
  if (user) {
    user.token = token
    setUser(user)
  }

  if (expireTime) {
    setTokenExpireTime(expireTime, typeof expireTime === 'number' && expireTime < 9999999999)
  }

  logger.debug('Token已更新')
}

/**
 * 清除所有token信息
 */
export function clearToken() {
  const user = getUser()
  if (user) {
    delete user.token
    delete user.refreshToken
    setUser(user)
  }

  // 清除存储的token信息
  const { removeStorage } = require('./storage')
  removeStorage('token_expire_time')
  removeStorage('refresh_token')

  logger.debug('Token已清除')
}

/**
 * 刷新token
 * @returns {Promise<string>} 新的token
 */
export async function refreshToken() {
  const refreshTokenValue = getRefreshToken()

  if (!refreshTokenValue) {
    throw new Error('没有refreshToken，无法刷新')
  }

  try {
    const response = await refreshTokenApi(refreshTokenValue)

    if (response.code === 200 && response.data) {
      const { token, refreshToken: newRefreshToken, expiresIn } = response.data

      // 更新token
      updateToken(token, expiresIn)

      // 更新refreshToken（如果返回了新的）
      if (newRefreshToken) {
        setRefreshToken(newRefreshToken)
      }

      logger.info('Token刷新成功')
      return token
    } else {
      throw new Error(response.msg || 'Token刷新失败')
    }
  } catch (error) {
    logger.error('Token刷新失败', error)
    throw error
  }
}

/**
 * 处理401错误，尝试刷新token
 * @param {Function} retryRequest 重试请求的函数
 * @returns {Promise} 重试后的请求结果
 */
export async function handle401Error(retryRequest) {
  // 如果没有正在刷新，开始刷新
  if (!isRefreshing) {
    isRefreshing = true

    try {
      // 刷新token
      const newToken = await refreshToken()

      // 通知所有订阅者
      onTokenRefreshed(newToken)

      // 重试原请求
      const result = await retryRequest()
      isRefreshing = false
      return result
    } catch (error) {
      // 刷新失败，清除token并跳转登录
      isRefreshing = false
      clearToken()
      throw error
    }
  } else {
    // 如果正在刷新，等待刷新完成
    return new Promise((resolve, reject) => {
      subscribeTokenRefresh((_token) => {
        // token刷新完成，重试请求
        retryRequest()
          .then(resolve)
          .catch(reject)
      })
    })
  }
}

/**
 * 检查并自动刷新token（如果需要）
 * @returns {Promise<boolean>} 是否刷新成功
 */
export async function checkAndRefreshToken() {
  const expireTime = getTokenExpireTime()

  // 如果没有设置过期时间，不自动刷新
  if (!expireTime) {
    return true
  }

  // 如果token即将过期，自动刷新
  if (isTokenExpired(expireTime)) {
    try {
      await refreshToken()
      return true
    } catch (error) {
      logger.error('自动刷新token失败', error)
      return false
    }
  }

  return true
}

export default {
  getToken,
  updateToken,
  clearToken,
  refreshToken,
  handle401Error,
  checkAndRefreshToken,
  isTokenExpired,
  getTokenExpireTime,
  setTokenExpireTime,
  getRefreshToken,
  setRefreshToken
}
