/**
 * 权限指令
 * 使用: v-permission="'permission_name'"
 * 或: v-permission="['permission1', 'permission2']" (满足任意一个)
 */

import { getUser } from '@/utils/storage'
import logger from '@/utils/logger'

/**
 * 检查用户是否有权限
 * @param {string|Array} permission 权限名称或权限数组
 * @returns {boolean} 是否有权限
 */
function checkPermission(permission) {
  try {
    const user = getUser()
    if (!user) {
      return false
    }

    // 如果用户是超级管理员（roleName === 1），拥有所有权限
    if (user.roleName === 1) {
      return true
    }

    // 获取用户权限列表
    const userPermissions = user.permissions || []

    // 如果permission是数组，检查是否有任意一个权限
    if (Array.isArray(permission)) {
      return permission.some(p => userPermissions.includes(p))
    }

    // 如果是字符串，直接检查
    return userPermissions.includes(permission)
  } catch (error) {
    logger.error('检查权限失败', error)
    return false
  }
}

/**
 * 权限指令
 */
export default {
  inserted(el, binding) {
    const permission = binding.value

    if (!permission) {
      // 如果没有传入权限值，默认隐藏
      el.style.display = 'none'
      return
    }

    if (!checkPermission(permission)) {
      // 没有权限，移除元素
      el.parentNode && el.parentNode.removeChild(el)
    }
  },

  update(el, binding) {
    const permission = binding.value

    if (!permission) {
      el.style.display = 'none'
      return
    }

    if (!checkPermission(permission)) {
      // 没有权限，隐藏元素
      el.style.display = 'none'
    } else {
      // 有权限，显示元素
      el.style.display = ''
    }
  }
}
