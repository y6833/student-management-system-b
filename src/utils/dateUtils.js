/**
 * 日期工具类
 * 基于dayjs提供统一的日期处理方法
 */

import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn' // 导入中文本地化
import relativeTime from 'dayjs/plugin/relativeTime'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import duration from 'dayjs/plugin/duration'

// 加载插件
dayjs.extend(relativeTime)
dayjs.extend(customParseFormat)
dayjs.extend(duration)

// 设置默认语言为中文
dayjs.locale('zh-cn')

/**
 * 格式化日期
 * @param {Date|string|number} date 日期
 * @param {string} format 格式，默认 'YYYY-MM-DD'
 * @returns {string} 格式化后的日期字符串
 */
export function formatDate(date, format = 'YYYY-MM-DD') {
  if (!date) return ''
  return dayjs(date).format(format)
}

/**
 * 格式化日期时间
 * @param {Date|string|number} date 日期
 * @param {string} format 格式，默认 'YYYY-MM-DD HH:mm:ss'
 * @returns {string} 格式化后的日期时间字符串
 */
export function formatDateTime(date, format = 'YYYY-MM-DD HH:mm:ss') {
  if (!date) return ''
  return dayjs(date).format(format)
}

/**
 * 格式化时间（仅时间部分）
 * @param {Date|string|number} date 日期
 * @param {string} format 格式，默认 'HH:mm:ss'
 * @returns {string} 格式化后的时间字符串
 */
export function formatTime(date, format = 'HH:mm:ss') {
  if (!date) return ''
  return dayjs(date).format(format)
}

/**
 * 获取相对时间（如：3天前、刚刚）
 * @param {Date|string|number} date 日期
 * @returns {string} 相对时间字符串
 */
export function fromNow(date) {
  if (!date) return ''
  return dayjs(date).fromNow()
}

/**
 * 解析日期
 * @param {string|Date|number} date 日期
 * @param {string} format 格式（可选）
 * @returns {dayjs.Dayjs} dayjs对象
 */
export function parseDate(date, format) {
  if (!date) return null
  if (format) {
    return dayjs(date, format)
  }
  return dayjs(date)
}

/**
 * 增加时间
 * @param {Date|string|number} date 日期
 * @param {number} value 数量
 * @param {string} unit 单位（'day', 'month', 'year'等）
 * @returns {dayjs.Dayjs} dayjs对象
 */
export function addTime(date, value, unit = 'day') {
  if (!date) return null
  return dayjs(date).add(value, unit)
}

/**
 * 减少时间
 * @param {Date|string|number} date 日期
 * @param {number} value 数量
 * @param {string} unit 单位（'day', 'month', 'year'等）
 * @returns {dayjs.Dayjs} dayjs对象
 */
export function subtractTime(date, value, unit = 'day') {
  if (!date) return null
  return dayjs(date).subtract(value, unit)
}

/**
 * 获取两个日期之间的差值
 * @param {Date|string|number} date1 日期1
 * @param {Date|string|number} date2 日期2
 * @param {string} unit 单位（'day', 'month', 'year'等）
 * @returns {number} 差值
 */
export function diff(date1, date2, unit = 'day') {
  if (!date1 || !date2) return 0
  return dayjs(date1).diff(dayjs(date2), unit)
}

/**
 * 判断日期是否有效
 * @param {Date|string|number} date 日期
 * @returns {boolean} 是否有效
 */
export function isValid(date) {
  if (!date) return false
  return dayjs(date).isValid()
}

/**
 * 判断日期是否在今天之前
 * @param {Date|string|number} date 日期
 * @returns {boolean}
 */
export function isBeforeToday(date) {
  if (!date) return false
  return dayjs(date).isBefore(dayjs(), 'day')
}

/**
 * 判断日期是否在今天之后
 * @param {Date|string|number} date 日期
 * @returns {boolean}
 */
export function isAfterToday(date) {
  if (!date) return false
  return dayjs(date).isAfter(dayjs(), 'day')
}

/**
 * 判断日期是否是今天
 * @param {Date|string|number} date 日期
 * @returns {boolean}
 */
export function isToday(date) {
  if (!date) return false
  return dayjs(date).isSame(dayjs(), 'day')
}

/**
 * 获取当前日期
 * @returns {dayjs.Dayjs}
 */
export function now() {
  return dayjs()
}

/**
 * 获取今天的开始时间（00:00:00）
 * @returns {dayjs.Dayjs}
 */
export function startOfToday() {
  return dayjs().startOf('day')
}

/**
 * 获取今天的结束时间（23:59:59）
 * @returns {dayjs.Dayjs}
 */
export function endOfToday() {
  return dayjs().endOf('day')
}

/**
 * 将日期转换为ISO字符串
 * @param {Date|string|number} date 日期
 * @returns {string}
 */
export function toISOString(date) {
  if (!date) return ''
  return dayjs(date).toISOString()
}

// 导出dayjs以便需要更高级功能时使用
export { dayjs }

