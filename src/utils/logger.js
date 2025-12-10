/**
 * 日志工具类
 * 统一管理日志输出，生产环境自动禁用
 */

const isDevelopment = process.env.NODE_ENV === 'development'

/**
 * 日志级别
 */
const LogLevel = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  NONE: 4
}

// 当前日志级别（可以通过环境变量配置）
let currentLevel = isDevelopment ? LogLevel.DEBUG : LogLevel.ERROR

/**
 * 设置日志级别
 * @param {number} level 日志级别
 */
export function setLogLevel(level) {
  currentLevel = level
}

/**
 * 是否应该输出日志
 * @param {number} level 日志级别
 * @returns {boolean}
 */
function shouldLog(level) {
  return level >= currentLevel
}

/**
 * 格式化日志消息
 * @param {string} type 日志类型
 * @param {string} message 消息
 * @param {any} data 数据
 * @returns {string}
 */
function formatMessage(type, message, data) {
  const timestamp = new Date().toISOString()
  let logMessage = `[${timestamp}] [${type}] ${message}`
  if (data !== undefined) {
    logMessage += `\n数据: ${JSON.stringify(data, null, 2)}`
  }
  return logMessage
}

/**
 * Debug日志（开发环境）
 * @param {string} message 消息
 * @param {any} data 数据（可选）
 */
export function debug(message, data) {
  if (shouldLog(LogLevel.DEBUG)) {
    console.debug(formatMessage('DEBUG', message, data))
  }
}

/**
 * Info日志
 * @param {string} message 消息
 * @param {any} data 数据（可选）
 */
export function info(message, data) {
  if (shouldLog(LogLevel.INFO)) {
    console.info(formatMessage('INFO', message, data))
  }
}

/**
 * Warning日志
 * @param {string} message 消息
 * @param {any} data 数据（可选）
 */
export function warn(message, data) {
  if (shouldLog(LogLevel.WARN)) {
    console.warn(formatMessage('WARN', message, data))
  }
}

/**
 * Error日志（生产环境也会输出）
 * @param {string} message 消息
 * @param {Error|any} error 错误对象或数据（可选）
 */
export function error(message, error) {
  if (shouldLog(LogLevel.ERROR)) {
    const errorMessage = error instanceof Error
      ? `${message}\n错误: ${error.message}\n堆栈: ${error.stack}`
      : formatMessage('ERROR', message, error)
    console.error(errorMessage)

    // 生产环境可以在这里上报错误到监控服务
    if (!isDevelopment && error instanceof Error) {
      // TODO: 上报错误到监控服务
      // reportError(error, { message })
    }
  }
}

/**
 * 分组日志（开发环境）
 * @param {string} label 分组标签
 * @param {Function} callback 回调函数
 */
export function group(label, callback) {
  if (shouldLog(LogLevel.DEBUG) && console.group) {
    console.group(label)
    try {
      callback()
    } finally {
      console.groupEnd()
    }
  } else {
    callback()
  }
}

/**
 * 表格日志（开发环境）
 * @param {any} data 数据
 * @param {Array<string>} columns 列名（可选）
 */
export function table(data, columns) {
  if (shouldLog(LogLevel.DEBUG) && console.table) {
    console.table(data, columns)
  }
}

/**
 * 性能测量
 * @param {string} label 标签
 * @returns {Function} 结束测量的函数
 */
export function time(label) {
  if (shouldLog(LogLevel.DEBUG) && console.time) {
    console.time(label)
    return () => {
      console.timeEnd(label)
    }
  }
  return () => {}
}

// 默认导出包含所有方法的对象
export default {
  debug,
  info,
  warn,
  error,
  group,
  table,
  time,
  setLogLevel,
  LogLevel
}

