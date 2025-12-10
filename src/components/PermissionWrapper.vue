<template>
  <div v-if="hasPermission">
    <slot></slot>
  </div>
  <div v-else-if="showFallback">
    <slot name="fallback">
      <div class="no-permission">
        <el-empty description="您没有权限访问此内容"/>
      </div>
    </slot>
  </div>
</template>

<script>
  import { getUser } from '@/utils/storage'
  import logger from '@/utils/logger'

  export default {
    name: 'PermissionWrapper',
    props: {
      // 权限名称或权限数组
      permission: {
        type: [String, Array],
        required: true
      },
      // 没有权限时是否显示fallback内容
      showFallback: {
        type: Boolean,
        default: false
      }
    },
    computed: {
      hasPermission() {
        return this.checkPermission(this.permission)
      }
    },
    methods: {
      checkPermission(permission) {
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
    }
  }
</script>

<style scoped>
.no-permission {
  padding: 40px;
  text-align: center;
}
</style>
