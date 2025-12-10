# 权限控制使用指南

## 📋 概述

项目已实现完整的权限控制系统，支持：
- ✅ 权限指令（v-permission）
- ✅ 权限组件（PermissionWrapper）
- ✅ 路由级权限控制
- ✅ 自动403页面

---

## 1. 权限指令使用

### 基本用法

```vue
<template>
  <!-- 单个权限检查 -->
  <el-button v-permission="'user:delete'">删除用户</el-button>
  
  <!-- 多个权限（满足任意一个即可显示） -->
  <el-button v-permission="['user:edit', 'user:update']">编辑用户</el-button>
  
  <!-- 在表格操作列中使用 -->
  <el-table-column label="操作">
    <template slot-scope="scope">
      <el-button v-permission="'user:edit'" @click="edit(scope.row)">编辑</el-button>
      <el-button v-permission="'user:delete'" type="danger" @click="remove(scope.row)">删除</el-button>
    </template>
  </el-table-column>
</template>
```

### 工作原理

- ✅ **有权限**: 元素正常显示
- ❌ **无权限**: 元素被自动移除（不是隐藏）
- ⚠️ **超级管理员**: roleName === 1 时，自动拥有所有权限

---

## 2. 权限组件使用

### 基本用法

```vue
<template>
  <PermissionWrapper permission="user:delete" :show-fallback="true">
    <el-button type="danger">删除用户</el-button>
    
    <!-- 没有权限时显示的内容 -->
    <template #fallback>
      <el-empty description="您没有删除权限"></el-empty>
    </template>
  </PermissionWrapper>
</template>

<script>
import PermissionWrapper from '@/components/PermissionWrapper'

export default {
  components: {
    PermissionWrapper
  }
}
</script>
```

### 属性说明

- `permission`: 权限名称或权限数组（必需）
- `show-fallback`: 是否在没有权限时显示fallback内容（默认false）

### 使用场景

**场景1**: 需要显示"无权限"提示时
```vue
<PermissionWrapper permission="user:delete" :show-fallback="true">
  <el-button>删除</el-button>
  <template #fallback>
    <span style="color: #999;">无权限</span>
  </template>
</PermissionWrapper>
```

**场景2**: 需要隐藏整个区域时
```vue
<PermissionWrapper permission="admin:view">
  <div class="admin-panel">
    <!-- 只有有权限的用户才能看到这个区域 -->
  </div>
</PermissionWrapper>
```

---

## 3. 路由级权限控制

### 配置方式

在路由配置中添加 `meta.permission`：

```javascript
// src/router/index.js
{
  path: 'admin',
  name: '管理员管理',
  component: () => import('../views/UserManagement/Admin.vue'),
  meta: {
    permission: 'admin:view' // 单个权限
    // 或
    // permission: ['admin:view', 'super:view'] // 多个权限（满足任意一个）
  }
}
```

### 工作原理

- ✅ **有权限**: 正常访问路由
- ❌ **无权限**: 自动跳转到 `/403` 页面
- 🔐 **未登录**: 跳转到登录页

---

## 4. 用户权限数据结构

### 必需字段

```javascript
{
  roleName: 1,  // 角色：1=超级管理员, 2=管理员, 3=教师, 4=学生
  permissions: [  // 权限列表
    'user:view',
    'user:edit',
    'user:delete',
    'admin:view',
    // ...
  ]
}
```

### 权限命名规范

建议使用 `资源:操作` 格式：

- `user:view` - 查看用户
- `user:edit` - 编辑用户
- `user:delete` - 删除用户
- `admin:view` - 查看管理员
- `score:export` - 导出成绩
- `file:upload` - 上传文件

---

## 5. 超级管理员

### 自动权限

超级管理员（`roleName === 1`）自动拥有所有权限，无需在permissions数组中列出。

```javascript
{
  roleName: 1,  // 超级管理员
  permissions: []  // 可以为空，但仍然拥有所有权限
}
```

---

## 6. 在组件中检查权限

### 使用computed

```vue
<script>
import { getUser } from '@/utils/storage'

export default {
  computed: {
    canDelete() {
      const user = getUser()
      if (user?.roleName === 1) return true
      return user?.permissions?.includes('user:delete') || false
    }
  },
  methods: {
    handleDelete() {
      if (!this.canDelete) {
        this.$message.error('您没有删除权限')
        return
      }
      // 执行删除操作
    }
  }
}
</script>
```

### 使用methods

```vue
<script>
import { getUser } from '@/utils/storage'

export default {
  methods: {
    hasPermission(permission) {
      const user = getUser()
      if (user?.roleName === 1) return true
      return user?.permissions?.includes(permission) || false
    },
    handleAction() {
      if (!this.hasPermission('user:edit')) {
        this.$message.error('您没有编辑权限')
        return
      }
      // 执行操作
    }
  }
}
</script>
```

---

## 7. 在API中使用权限

如果需要在API调用前检查权限：

```javascript
import { getUser } from '@/utils/storage'

export function deleteUser(userId) {
  const user = getUser()
  const hasPermission = user?.roleName === 1 || user?.permissions?.includes('user:delete')
  
  if (!hasPermission) {
    return Promise.reject(new Error('没有删除权限'))
  }
  
  return request({
    url: `/admin/user/${userId}`,
    method: 'DELETE'
  })
}
```

---

## 8. 最佳实践

### ✅ 推荐做法

1. **在模板中使用指令** - 最简单直接
   ```vue
   <el-button v-permission="'user:delete'">删除</el-button>
   ```

2. **复杂场景使用组件** - 需要显示无权限提示时
   ```vue
   <PermissionWrapper permission="admin:view" :show-fallback="true">
     <AdminPanel />
   </PermissionWrapper>
   ```

3. **路由级控制重要页面** - 保护整个页面
   ```javascript
   {
     path: '/admin',
     meta: { permission: 'admin:view' }
   }
   ```

### ❌ 不推荐做法

1. ❌ 在模板中写复杂权限逻辑
2. ❌ 重复权限检查代码
3. ❌ 硬编码权限字符串（应该集中管理）

---

## 9. 权限集中管理（可选优化）

建议创建一个权限常量文件：

```javascript
// src/constants/permissions.js
export const PERMISSIONS = {
  // 用户管理
  USER_VIEW: 'user:view',
  USER_EDIT: 'user:edit',
  USER_DELETE: 'user:delete',
  
  // 管理员管理
  ADMIN_VIEW: 'admin:view',
  ADMIN_EDIT: 'admin:edit',
  
  // 成绩管理
  SCORE_VIEW: 'score:view',
  SCORE_EXPORT: 'score:export',
  
  // 文件管理
  FILE_UPLOAD: 'file:upload',
  FILE_DELETE: 'file:delete'
}

// 使用
import { PERMISSIONS } from '@/constants/permissions'
<el-button v-permission="PERMISSIONS.USER_DELETE">删除</el-button>
```

---

## 10. 常见问题

### Q: 权限指令和组件有什么区别？
A: 
- **指令**: 没有权限时直接移除元素，适合按钮等简单元素
- **组件**: 可以显示fallback内容，适合复杂区域

### Q: 如何调试权限问题？
A: 
1. 检查用户权限数据：`getUser().permissions`
2. 检查是否为超级管理员：`getUser().roleName === 1`
3. 使用浏览器开发者工具查看元素是否被移除

### Q: 如何动态更新权限？
A: 
1. 更新用户信息：`setUser(newUserData)`
2. 组件会自动响应权限变化

---

## 📚 相关文件

- `src/directives/permission.js` - 权限指令实现
- `src/components/PermissionWrapper.vue` - 权限组件
- `src/views/403.vue` - 403错误页面
- `src/router/index.js` - 路由权限配置
- `src/utils/storage.js` - 用户信息存储

