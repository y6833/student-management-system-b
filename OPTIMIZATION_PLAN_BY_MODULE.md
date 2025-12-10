# 项目优化计划（按功能模块）

## 📋 目录

1. [认证与权限管理](#1-认证与权限管理)
2. [API请求与网络通信](#2-api请求与网络通信)
3. [数据存储管理](#3-数据存储管理)
4. [路由与导航](#4-路由与导航)
5. [用户管理模块](#5-用户管理模块)
6. [成绩管理模块](#6-成绩管理模块)
7. [学习分析模块](#7-学习分析模块)
8. [AI功能模块](#8-ai功能模块)
9. [资源管理模块](#9-资源管理模块)
10. [图表展示模块](#10-图表展示模块)
11. [依赖管理](#11-依赖管理)
12. [开发工具与规范](#12-开发工具与规范)

---

## 1. 认证与权限管理

### ✅ 已完成
- [x] 路由守卫 - 添加登录验证
- [x] Token管理 - 在请求拦截器中自动添加token
- [x] 401处理 - 自动跳转登录页

### ⏳ 待优化

#### 1.1 Token刷新机制 ⭐⭐⭐
**问题**: Token过期后只能重新登录，没有自动刷新机制  
**影响**: 用户体验差，需要频繁登录  
**解决方案**:
- 实现token刷新接口调用
- 在401响应时自动尝试刷新token
- 刷新失败后再跳转登录页

**涉及文件**:
- `src/utils/request.js`
- `src/api/login.js` (需添加refreshToken接口)

**优先级**: 高

---

#### 1.2 权限控制完善 ⭐⭐
**问题**: 
- 权限检查分散在各个组件中
- 缺少统一的权限指令/组件
- 侧边栏菜单权限控制不够精细化

**解决方案**:
- 创建权限指令 `v-permission`
- 创建权限组件 `<PermissionWrapper>`
- 优化路由meta中的权限配置
- 统一权限检查逻辑

**涉及文件**:
- `src/directives/permission.js` (新建)
- `src/components/PermissionWrapper.vue` (新建)
- `src/router/index.js`
- `src/components/Aside.vue`

**优先级**: 中

---

#### 1.3 登录表单优化 ⭐
**问题**: 
- 登录验证逻辑冗余
- 缺少登录加载状态
- 密码明文传输（如果后端支持，可考虑加密）

**解决方案**:
- 简化登录验证逻辑
- 添加loading状态
- 考虑前端加密（如果后端要求）

**涉及文件**:
- `src/views/Login.vue`

**优先级**: 低

---

## 2. API请求与网络通信

### ✅ 已完成
- [x] 环境变量配置
- [x] 请求/响应拦截器优化
- [x] 错误处理增强
- [x] HTTP状态码详细处理

### ⏳ 待优化

#### 2.1 请求重试机制 ⭐⭐⭐
**问题**: 网络波动时请求失败，需要手动重试  
**影响**: 用户体验差，特别是移动端网络不稳定时  
**解决方案**:
- 实现请求重试工具函数
- 支持配置重试次数和重试延迟
- 只对GET请求和部分POST请求启用重试
- 添加指数退避算法

**涉及文件**:
- `src/utils/request.js`
- `src/utils/retryHandler.js` (新建)

**优先级**: 高

**示例代码**:
```javascript
// 配置示例
config.retry = 3  // 重试3次
config.retryDelay = 1000  // 初始延迟1秒
```

---

#### 2.2 请求缓存机制 ⭐⭐
**问题**: 相同的数据被重复请求，浪费资源  
**影响**: 性能问题，特别是在列表页面频繁切换时  
**解决方案**:
- 实现请求缓存工具类
- 支持内存缓存和sessionStorage缓存
- 可配置缓存时间
- 针对静态数据（学科列表、班级列表等）启用缓存

**涉及文件**:
- `src/utils/cache.js` (新建)
- `src/utils/request.js`
- `src/api/*.js` (在相应接口中启用缓存)

**优先级**: 中

**需要缓存的数据**:
- 学科列表
- 班级列表
- 年级列表
- 专业列表
- 权限列表

---

#### 2.3 请求超时优化 ⭐⭐
**问题**: 所有请求使用相同的超时时间  
**影响**: 文件上传等长时间操作可能超时  
**解决方案**:
- 根据请求类型设置不同的超时时间
- 文件上传: 300秒
- 普通请求: 10秒
- 实时数据: 5秒

**涉及文件**:
- `src/utils/request.js`
- `src/api/*.js` (为特殊请求设置超时)

**优先级**: 中

---

#### 2.4 取消重复请求 ⭐
**问题**: 快速点击按钮时可能发送多个相同请求  
**影响**: 资源浪费，可能导致数据不一致  
**解决方案**:
- 实现请求取消机制
- 使用axios的CancelToken
- 对于相同请求，取消之前的请求

**涉及文件**:
- `src/utils/request.js`
- `src/utils/requestCancel.js` (新建)

**优先级**: 低

---

#### 2.5 请求日志与监控 ⭐
**问题**: 缺少请求日志，难以排查问题  
**影响**: 调试困难，无法监控API性能  
**解决方案**:
- 开发环境记录请求日志
- 生产环境上报慢请求和错误请求
- 可配置日志级别

**涉及文件**:
- `src/utils/request.js`
- `src/utils/logger.js` (新建)

**优先级**: 低

---

## 3. 数据存储管理

### ✅ 已完成
- [x] localStorage工具类 (`src/utils/storage.js`)
- [x] JSON解析工具类 (`src/utils/jsonUtils.js`)
- [x] Vuex用户状态管理

### ⏳ 待优化

#### 3.1 统一使用storage工具类 ⭐⭐⭐
**问题**: 部分组件仍直接使用localStorage和JSON.parse  
**影响**: 代码不一致，存在安全隐患  
**解决方案**:
- 全局搜索替换所有localStorage直接调用
- 替换所有JSON.parse为safeJsonParse
- 统一使用storage工具类

**涉及文件**: 所有使用localStorage的组件
- `src/views/**/*.vue`
- `src/components/**/*.vue`

**优先级**: 高

---

#### 3.2 SessionStorage支持 ⭐⭐
**问题**: 只有localStorage，缺少sessionStorage支持  
**影响**: 无法利用sessionStorage的会话特性  
**解决方案**:
- 在storage.js中添加sessionStorage方法
- 区分数据存储场景（永久 vs 会话）

**涉及文件**:
- `src/utils/storage.js`

**优先级**: 中

---

#### 3.3 数据加密 ⭐
**问题**: 敏感数据（如token）明文存储  
**影响**: 存在XSS风险  
**解决方案**:
- 对敏感数据进行加密存储
- 使用crypto-js进行加密/解密
- 提供加密存储方法

**涉及文件**:
- `src/utils/storage.js`
- `src/utils/crypto.js` (新建)

**优先级**: 低（如果项目对安全性要求高，可提升优先级）

---

## 4. 路由与导航

### ✅ 已完成
- [x] 路由守卫添加
- [x] 动态路由导入

### ⏳ 待优化

#### 4.1 路由权限控制 ⭐⭐
**问题**: 路由权限控制不够细化  
**影响**: 用户可能访问无权限的页面  
**解决方案**:
- 在路由meta中添加权限标识
- 路由守卫中根据权限判断
- 无权限时显示403页面

**涉及文件**:
- `src/router/index.js`
- `src/views/403.vue` (新建)

**优先级**: 中

---

#### 4.2 路由懒加载分组 ⭐
**问题**: 所有路由都是独立打包  
**影响**: 首次加载较慢  
**解决方案**:
- 按功能模块分组打包
- 使用webpack的魔法注释

**涉及文件**:
- `src/router/index.js`

**优先级**: 低

---

#### 4.3 路由过渡动画 ⭐
**问题**: 路由切换没有过渡效果  
**影响**: 用户体验一般  
**解决方案**:
- 添加路由过渡动画
- 不同路由使用不同动画效果

**涉及文件**:
- `src/App.vue`
- `src/router/index.js`

**优先级**: 低

---

## 5. 用户管理模块

### ⏳ 待优化

#### 5.1 统一用户信息获取 ⭐⭐⭐
**问题**: 多处使用`JSON.parse(localStorage.getItem("user"))`  
**影响**: 代码重复，容易出错  
**解决方案**:
- 统一使用Vuex或storage工具类
- 创建用户相关的composable/mixin

**涉及文件**:
- `src/views/UserManagement/**/*.vue`
- `src/components/Header.vue`
- `src/components/Aside.vue`

**优先级**: 高

---

#### 5.2 用户列表性能优化 ⭐⭐
**问题**: 
- 用户列表可能有大量数据
- 缺少虚拟滚动
- 每次切换都重新请求数据

**解决方案**:
- 实现虚拟滚动（如果数据量很大）
- 添加列表缓存
- 优化分页逻辑

**涉及文件**:
- `src/views/UserManagement/Student.vue`
- `src/views/UserManagement/Teacher.vue`
- `src/views/UserManagement/Admin.vue`

**优先级**: 中

---

#### 5.3 表单验证统一 ⭐
**问题**: 表单验证规则分散在各个组件  
**影响**: 维护困难，验证规则不一致  
**解决方案**:
- 创建统一的验证规则文件
- 抽取公共验证方法

**涉及文件**:
- `src/utils/validators.js` (新建)
- `src/views/UserManagement/**/*.vue`

**优先级**: 低

---

## 6. 成绩管理模块

### ⏳ 待优化

#### 6.1 日期处理统一 ⭐⭐⭐
**问题**: 
- 使用了moment但dayjs也在依赖中
- 日期格式化逻辑分散

**解决方案**:
- 统一使用dayjs（更轻量）
- 创建日期工具类
- 替换所有moment调用

**涉及文件**:
- `src/utils/dateUtils.js` (新建)
- `src/views/TeacherManagement/**/*.vue` (12个文件)
- `package.json` (移除moment)

**优先级**: 高

**涉及文件列表**:
- `src/views/UserManagement/Teacher.vue`
- `src/views/UserManagement/Student.vue`
- `src/views/UserManagement/Person.vue`
- `src/views/UserManagement/Admin.vue`
- `src/views/TeacherManagement/Scores.vue`
- `src/views/AdminManagement/Courses.vue`
- `src/views/AdminManagement/Schedules.vue`
- `src/views/AuthorityManagement/UserPermission.vue`
- `src/views/AdminManagement/Class.vue`
- `src/views/AdminManagement/Major.vue`
- `src/views/TeacherManagement/examination.vue`

---

#### 6.2 成绩导入导出优化 ⭐⭐
**问题**: 
- 导入导出功能可能缺少错误处理
- 大文件处理可能有问题

**解决方案**:
- 添加进度提示
- 优化大文件处理
- 添加错误处理

**涉及文件**:
- `src/views/TeacherManagement/Scores.vue`
- `src/api/scores.js`

**优先级**: 中

---

#### 6.3 成绩数据缓存 ⭐
**问题**: 成绩数据没有缓存，重复请求  
**解决方案**:
- 对已查询的成绩数据进行缓存
- 缓存过期时间可配置

**涉及文件**:
- `src/views/TeacherManagement/**/*.vue`
- `src/utils/cache.js` (新建)

**优先级**: 低

---

## 7. 学习分析模块

### ⏳ 待优化

#### 7.1 图表性能优化 ⭐⭐⭐
**问题**: 
- ECharts图表可能性能问题
- 数据更新时可能重复渲染

**解决方案**:
- 优化图表数据更新逻辑
- 大数据量时使用数据采样
- 添加图表加载状态

**涉及文件**:
- `src/components/fig/**/*.vue`
- `src/views/ScoreAnalysis/**/*.vue`
- `src/views/LearningDiagnosis/**/*.vue`

**优先级**: 高

---

#### 7.2 错误处理完善 ⭐⭐
**问题**: 大量console.error，缺少统一错误处理  
**影响**: 生产环境仍有日志，用户体验差  
**解决方案**:
- 创建日志工具类
- 生产环境禁用console
- 统一错误提示

**涉及文件**:
- `src/utils/logger.js` (新建)
- `src/views/LearningDiagnosis/**/*.vue`
- `src/views/LearningEfficiency/**/*.vue`
- `src/views/LearningSuggestion/**/*.vue`

**优先级**: 中

**需要清理的文件** (93处console语句):
- `src/views/LearningDiagnosis/WeakPointsAnalysis.vue` (11处)
- `src/views/AiTutoring/AiTutoringManagement.vue` (6处)
- `src/views/LearningEfficiency/LearningEfficiencyAnalysis.vue` (8处)
- `src/views/LearningSuggestion/LearningPlanManagement.vue` (9处)
- `src/views/AiTutoring/AiTutoringDetail.vue` (4处)
- `src/views/LearningResource/ResourceManagement.vue` (8处)
- `src/views/ScoreAnalysis/ScoreDistribution.vue` (3处)
- `src/views/chat/index.vue` (3处)
- `src/views/dashboard/index.vue` (4处)
- 其他文件中的注释掉的console

---

#### 7.3 数据加载优化 ⭐⭐
**问题**: 数据加载缺少骨架屏，用户体验一般  
**解决方案**:
- 添加骨架屏组件
- 优化加载状态显示
- 添加空数据提示

**涉及文件**:
- `src/components/Skeleton.vue` (新建)
- `src/views/LearningDiagnosis/**/*.vue`
- `src/views/LearningEfficiency/**/*.vue`

**优先级**: 中

---

## 8. AI功能模块

### ⏳ 待优化

#### 8.1 WebSocket重连机制 ⭐⭐⭐
**问题**: WebSocket连接断开后没有自动重连  
**影响**: 用户需要手动刷新页面  
**解决方案**:
- 实现指数退避重连机制
- 添加连接状态显示
- 重连失败时给出提示

**涉及文件**:
- `src/utils/sparkApi.js`
- `src/views/chat/index.vue`

**优先级**: 高

---

#### 8.2 WebSocket错误处理 ⭐⭐
**问题**: WebSocket错误处理不完善  
**解决方案**:
- 完善错误处理逻辑
- 添加详细的错误提示
- 记录错误日志

**涉及文件**:
- `src/utils/sparkApi.js`
- `src/views/chat/index.vue`
- `src/views/AiTutoring/**/*.vue`

**优先级**: 中

---

#### 8.3 AI对话历史管理 ⭐
**问题**: 对话历史可能丢失  
**解决方案**:
- 保存对话历史到localStorage
- 支持导出对话记录
- 支持清空历史

**涉及文件**:
- `src/views/chat/index.vue`
- `src/views/AiTutoring/**/*.vue`

**优先级**: 低

---

## 9. 资源管理模块

### ⏳ 待优化

#### 9.1 文件上传优化 ⭐⭐⭐
**问题**: 
- 大文件上传可能超时
- 缺少上传进度显示
- 缺少断点续传

**解决方案**:
- 实现分片上传
- 添加上传进度条
- 支持断点续传（如果需要）

**涉及文件**:
- `src/views/AdminManagement/Files.vue`
- `src/api/files.js`
- `src/utils/upload.js` (新建)

**优先级**: 高

---

#### 9.2 文件预览功能 ⭐⭐
**问题**: 可能缺少文件预览功能  
**解决方案**:
- 支持图片预览
- 支持PDF预览
- 支持Office文档预览（使用在线服务）

**涉及文件**:
- `src/components/FilePreview.vue` (新建)
- `src/views/AdminManagement/Files.vue`

**优先级**: 中

---

#### 9.3 资源搜索优化 ⭐
**问题**: 搜索可能不够智能  
**解决方案**:
- 实现防抖搜索
- 添加高级搜索
- 保存搜索历史

**涉及文件**:
- `src/views/LearningResource/ResourceManagement.vue`
- `src/utils/debounce.js` (新建)

**优先级**: 低

---

## 10. 图表展示模块

### ⏳ 待优化

#### 10.1 图表组件封装 ⭐⭐
**问题**: 图表组件可能缺少统一封装  
**解决方案**:
- 创建基础图表组件
- 统一图表配置
- 支持主题切换

**涉及文件**:
- `src/components/charts/BaseChart.vue` (新建)
- `src/components/fig/**/*.vue`

**优先级**: 中

---

#### 10.2 图表响应式 ⭐⭐
**问题**: 图表可能不够响应式  
**解决方案**:
- 监听窗口大小变化
- 自动调整图表大小
- 移动端优化

**涉及文件**:
- `src/components/fig/**/*.vue`

**优先级**: 中

---

#### 10.3 图表导出功能 ⭐
**问题**: 可能缺少图表导出功能  
**解决方案**:
- 支持导出为图片
- 支持导出为PDF
- 支持导出数据

**涉及文件**:
- `src/components/fig/**/*.vue`
- `src/utils/chartExport.js` (新建)

**优先级**: 低

---

## 11. 依赖管理

### ⏳ 待优化

#### 11.1 升级Axios ⭐⭐⭐
**问题**: 当前使用axios@0.25.0，版本过旧  
**影响**: 可能存在安全漏洞，缺少新特性  
**解决方案**:
- 升级到axios@1.x最新版本
- 检查API兼容性
- 更新相关代码

**涉及文件**:
- `package.json`
- `src/utils/request.js`

**优先级**: 高

---

#### 11.2 移除moment依赖 ⭐⭐⭐
**问题**: 同时使用moment和dayjs  
**影响**: 增加包体积  
**解决方案**:
- 统一使用dayjs
- 移除moment
- 替换所有moment调用

**涉及文件**:
- `package.json`
- 12个使用moment的组件（见6.1）

**优先级**: 高

---

#### 11.3 依赖安全审计 ⭐⭐
**问题**: 可能存在安全漏洞的依赖  
**解决方案**:
- 运行`npm audit`
- 修复安全漏洞
- 定期更新依赖

**优先级**: 中

---

## 12. 开发工具与规范

### ⏳ 待优化

#### 12.1 ESLint配置 ⭐⭐⭐
**问题**: 缺少代码规范检查  
**影响**: 代码风格不统一  
**解决方案**:
- 配置ESLint
- 添加Vue专用规则
- 配置自动修复

**涉及文件**:
- `.eslintrc.js` (新建)
- `package.json`

**优先级**: 高

---

#### 12.2 Prettier配置 ⭐⭐
**问题**: 缺少代码格式化工具  
**解决方案**:
- 配置Prettier
- 与ESLint集成
- 配置保存时自动格式化

**涉及文件**:
- `.prettierrc` (新建)
- `.prettierignore` (新建)

**优先级**: 中

---

#### 12.3 Git Hooks ⭐⭐
**问题**: 缺少提交前检查  
**解决方案**:
- 配置husky
- 提交前运行lint和测试
- 提交信息规范

**涉及文件**:
- `.husky/pre-commit` (新建)
- `package.json`

**优先级**: 中

---

#### 12.4 代码注释规范 ⭐
**问题**: 缺少统一的注释规范  
**解决方案**:
- 使用JSDoc注释规范
- 为公共方法添加注释
- 添加README说明

**优先级**: 低

---

#### 12.5 TypeScript迁移 ⭐
**问题**: 使用JavaScript，缺少类型检查  
**解决方案**:
- 逐步迁移到TypeScript
- 或使用JSDoc类型注释

**优先级**: 低（长期规划）

---

## 📊 优化优先级总览

### 🔴 高优先级（立即处理）
1. Token刷新机制（认证模块）
2. 统一使用storage工具类（存储模块）
3. 日期处理统一（成绩模块）
4. 图表性能优化（学习分析模块）
5. WebSocket重连机制（AI模块）
6. 文件上传优化（资源管理模块）
7. 升级Axios（依赖管理）
8. 移除moment依赖（依赖管理）
9. ESLint配置（开发工具）

### 🟡 中优先级（近期处理）
1. 权限控制完善（认证模块）
2. 请求缓存机制（API模块）
3. 请求超时优化（API模块）
4. 路由权限控制（路由模块）
5. 用户列表性能优化（用户管理模块）
6. 错误处理完善（学习分析模块）
7. 数据加载优化（学习分析模块）
8. WebSocket错误处理（AI模块）
9. 图表组件封装（图表模块）
10. 图表响应式（图表模块）
11. Prettier配置（开发工具）
12. Git Hooks（开发工具）

### 🟢 低优先级（长期优化）
1. 登录表单优化（认证模块）
2. 取消重复请求（API模块）
3. 请求日志与监控（API模块）
4. 数据加密（存储模块）
5. 路由过渡动画（路由模块）
6. 表单验证统一（用户管理模块）
7. 成绩数据缓存（成绩模块）
8. AI对话历史管理（AI模块）
9. 文件预览功能（资源管理模块）
10. 资源搜索优化（资源管理模块）
11. 图表导出功能（图表模块）
12. 代码注释规范（开发工具）
13. TypeScript迁移（开发工具）

---

## 📝 实施建议

### 第一阶段（1-2周）
专注高优先级优化：
1. 升级依赖（Axios、移除moment）
2. 统一storage工具类使用
3. 日期处理统一
4. WebSocket重连机制
5. ESLint配置

### 第二阶段（2-3周）
处理中优先级优化：
1. Token刷新机制
2. 请求缓存机制
3. 权限控制完善
4. 错误处理完善
5. 图表性能优化

### 第三阶段（持续）
长期优化：
- 性能优化
- 用户体验提升
- 代码规范
- 功能增强

---

## 📚 相关文档

- [环境变量配置说明](./ENV_SETUP.md)
- [已完成的优化详情](./OPTIMIZATION_REPORT.md)
- [工具类使用说明](./OPTIMIZATION_REPORT.md#使用说明)

