# 📋 待优化项目清单

## 📊 当前完成度：约 90%

## ✅ 已完成项目（核心基础）

### 依赖管理 ✅
- ✅ 升级Axios (0.25.0 → 1.6.0)
- ✅ 移除moment依赖

### 工具类 ✅
- ✅ 存储工具类
- ✅ JSON工具类
- ✅ 日期工具类
- ✅ 日志工具类
- ✅ 请求重试工具
- ✅ 缓存工具类
- ✅ 缓存请求工具

### 代码迁移 ✅
- ✅ localStorage迁移（11个文件）
- ✅ moment迁移（12个文件）
- ✅ WebSocket重连机制

### 功能优化 ✅
- ✅ 请求重试机制
- ✅ 请求缓存机制
- ✅ 请求超时优化
- ✅ ESLint配置

---

## ⏳ 待优化项目（按优先级）

### 🔴 高优先级（重要功能）

#### 1. Token刷新机制 ⭐⭐⭐
**状态**: ⏳ 待开始  
**描述**: Token过期后自动刷新，无需重新登录  
**影响**: 用户体验提升  
**涉及文件**:
- `src/utils/request.js`
- `src/api/login.js` (需要添加refreshToken接口)
- `src/store/index.js`

**实现要点**:
- 实现refreshToken接口调用
- 401响应时自动尝试刷新token
- 刷新失败后再跳转登录页
- 支持并发请求时的token刷新

---

#### 2. 权限控制完善 ⭐⭐⭐
**状态**: ⏳ 待开始  
**描述**: 创建权限指令和组件，统一权限管理  
**影响**: 代码可维护性、安全性  
**涉及文件**:
- `src/directives/permission.js` (新建)
- `src/components/PermissionWrapper.vue` (新建)
- `src/router/index.js`
- `src/components/Aside.vue`

**实现要点**:
- 创建 `v-permission` 指令
- 创建 `<PermissionWrapper>` 组件
- 优化路由meta中的权限配置
- 统一权限检查逻辑

---

#### 3. 图表性能优化 ⭐⭐⭐
**状态**: ⏳ 待开始  
**描述**: 优化ECharts图表渲染性能  
**影响**: 页面性能，特别是大数据量时  
**涉及文件**:
- `src/components/fig/**/*.vue` (所有图表组件)
- `src/views/ScoreAnalysis/**/*.vue`
- `src/views/LearningDiagnosis/**/*.vue`

**实现要点**:
- 优化图表数据更新逻辑
- 大数据量时使用数据采样
- 添加图表加载状态
- 防抖处理图表resize

---

#### 4. 文件上传优化 ⭐⭐⭐
**状态**: ⏳ 待开始  
**描述**: 大文件上传优化，支持进度显示  
**影响**: 用户体验，特别是大文件上传时  
**涉及文件**:
- `src/views/AdminManagement/Files.vue`
- `src/api/files.js`
- `src/utils/upload.js` (新建)

**实现要点**:
- 实现分片上传
- 添加上传进度条
- 支持断点续传（可选）
- 优化错误处理

---

### 🟡 中优先级（体验优化）

#### 5. 路由权限控制 ⭐⭐
**状态**: ⏳ 待开始  
**描述**: 路由级别的权限控制  
**影响**: 安全性提升  
**涉及文件**:
- `src/router/index.js`
- `src/views/403.vue` (新建)

**实现要点**:
- 在路由meta中添加权限标识
- 路由守卫中根据权限判断
- 无权限时显示403页面

---

#### 6. 用户列表性能优化 ⭐⭐
**状态**: ⏳ 待开始  
**描述**: 优化用户列表加载和渲染性能  
**影响**: 大数据量时的性能  
**涉及文件**:
- `src/views/UserManagement/Student.vue`
- `src/views/UserManagement/Teacher.vue`
- `src/views/UserManagement/Admin.vue`

**实现要点**:
- 实现虚拟滚动（如果数据量很大）
- 添加列表缓存
- 优化分页逻辑

---

#### 7. 错误处理完善 ⭐⭐
**状态**: ⏳ 部分完成  
**描述**: 替换console为logger，统一错误处理  
**影响**: 生产环境日志管理  
**涉及文件**:
- `src/views/LearningDiagnosis/**/*.vue` (11处console)
- `src/views/AiTutoring/**/*.vue` (10处console)
- `src/views/LearningEfficiency/**/*.vue` (8处console)
- `src/views/LearningSuggestion/**/*.vue` (9处console)
- `src/views/LearningResource/**/*.vue` (8处console)
- 其他文件中的console语句

**实现要点**:
- 将console.error替换为logger.error
- 将console.log替换为logger.debug
- 将console.warn替换为logger.warn
- 移除注释掉的console语句

**进度**: 93处console语句待处理

---

#### 8. 数据加载优化 ⭐⭐
**状态**: ⏳ 待开始  
**描述**: 添加骨架屏和加载状态优化  
**影响**: 用户体验  
**涉及文件**:
- `src/components/Skeleton.vue` (新建)
- `src/views/LearningDiagnosis/**/*.vue`
- `src/views/LearningEfficiency/**/*.vue`

**实现要点**:
- 创建骨架屏组件
- 优化加载状态显示
- 添加空数据提示

---

#### 9. WebSocket错误处理 ⭐⭐
**状态**: ⏳ 部分完成  
**描述**: 完善WebSocket错误处理和用户提示  
**影响**: AI聊天功能的稳定性  
**涉及文件**:
- `src/utils/sparkApi.js` (已优化，可进一步完善)
- `src/views/chat/index.vue`
- `src/views/AiTutoring/**/*.vue`

**实现要点**:
- 完善错误处理逻辑
- 添加详细的错误提示
- 记录错误日志

---

#### 10. 图表组件封装 ⭐⭐
**状态**: ⏳ 待开始  
**描述**: 创建基础图表组件，统一图表配置  
**影响**: 代码复用性  
**涉及文件**:
- `src/components/charts/BaseChart.vue` (新建)
- `src/components/fig/**/*.vue`

**实现要点**:
- 创建基础图表组件
- 统一图表配置
- 支持主题切换

---

#### 11. 图表响应式 ⭐⭐
**状态**: ⏳ 待开始  
**描述**: 优化图表在不同屏幕尺寸下的显示  
**影响**: 移动端体验  
**涉及文件**:
- `src/components/fig/**/*.vue`

**实现要点**:
- 监听窗口大小变化
- 自动调整图表大小
- 移动端优化

---

#### 12. Prettier配置 ⭐⭐
**状态**: ⏳ 待开始  
**描述**: 代码格式化工具配置  
**影响**: 代码风格统一  
**涉及文件**:
- `.prettierrc` (新建)
- `.prettierignore` (新建)
- `package.json`

**实现要点**:
- 配置Prettier
- 与ESLint集成
- 配置保存时自动格式化

---

#### 13. Git Hooks ⭐⭐
**状态**: ⏳ 待开始  
**描述**: 提交前代码检查  
**影响**: 代码质量保障  
**涉及文件**:
- `.husky/pre-commit` (新建)
- `package.json`

**实现要点**:
- 配置husky
- 提交前运行lint和测试
- 提交信息规范

---

### 🟢 低优先级（长期优化）

#### 14. 登录表单优化 ⭐
**状态**: ⏳ 待开始  
**描述**: 优化登录验证逻辑和UI  
**影响**: 用户体验  
**涉及文件**:
- `src/views/Login.vue`

---

#### 15. 取消重复请求 ⭐
**状态**: ⏳ 待开始  
**描述**: 防止重复请求  
**影响**: 资源浪费减少  
**涉及文件**:
- `src/utils/request.js`
- `src/utils/requestCancel.js` (新建)

---

#### 16. 请求日志与监控 ⭐
**状态**: ⏳ 待开始  
**描述**: 请求日志记录和性能监控  
**影响**: 调试和性能分析  
**涉及文件**:
- `src/utils/request.js`
- `src/utils/logger.js` (已有基础)

---

#### 17. 数据加密 ⭐
**状态**: ⏳ 待开始  
**描述**: 敏感数据加密存储  
**影响**: 安全性（如果项目要求高）  
**涉及文件**:
- `src/utils/storage.js`
- `src/utils/crypto.js` (新建)

---

#### 18. 路由过渡动画 ⭐
**状态**: ⏳ 待开始  
**描述**: 添加路由切换动画  
**影响**: 用户体验  
**涉及文件**:
- `src/App.vue`
- `src/router/index.js`

---

#### 19. 表单验证统一 ⭐
**状态**: ⏳ 待开始  
**描述**: 统一的表单验证规则  
**影响**: 代码维护性  
**涉及文件**:
- `src/utils/validators.js` (新建)
- `src/views/UserManagement/**/*.vue`

---

#### 20. 成绩数据缓存 ⭐
**状态**: ⏳ 待开始  
**描述**: 成绩数据缓存  
**影响**: 性能优化  
**涉及文件**:
- `src/views/TeacherManagement/**/*.vue`
- `src/utils/cache.js` (已有)

---

#### 21. AI对话历史管理 ⭐
**状态**: ⏳ 待开始  
**描述**: 保存和导出对话历史  
**影响**: 功能完善  
**涉及文件**:
- `src/views/chat/index.vue`
- `src/views/AiTutoring/**/*.vue`

---

#### 22. 文件预览功能 ⭐
**状态**: ⏳ 待开始  
**描述**: 支持图片、PDF等文件预览  
**影响**: 功能完善  
**涉及文件**:
- `src/components/FilePreview.vue` (新建)
- `src/views/AdminManagement/Files.vue`

---

#### 23. 资源搜索优化 ⭐
**状态**: ⏳ 待开始  
**描述**: 防抖搜索、高级搜索  
**影响**: 搜索体验  
**涉及文件**:
- `src/views/LearningResource/ResourceManagement.vue`
- `src/utils/debounce.js` (新建)

---

#### 24. 图表导出功能 ⭐
**状态**: ⏳ 待开始  
**描述**: 图表导出为图片/PDF  
**影响**: 功能完善  
**涉及文件**:
- `src/components/fig/**/*.vue`
- `src/utils/chartExport.js` (新建)

---

#### 25. 代码注释规范 ⭐
**状态**: ⏳ 待开始  
**描述**: JSDoc注释规范  
**影响**: 代码可读性  
**涉及文件**: 所有公共方法

---

#### 26. TypeScript迁移 ⭐
**状态**: ⏳ 待开始  
**描述**: 逐步迁移到TypeScript  
**影响**: 类型安全（长期规划）  
**优先级**: 低（长期规划）

---

## 📈 优化建议顺序

### 立即处理（高优先级）
1. **Token刷新机制** - 显著提升用户体验
2. **权限控制完善** - 提升代码质量和安全性
3. **Console清理** - 生产环境日志管理

### 近期处理（中优先级）
4. **图表性能优化** - 提升页面性能
5. **文件上传优化** - 提升用户体验
6. **数据加载优化** - 提升用户体验
7. **Prettier配置** - 提升开发效率

### 长期优化（低优先级）
8. 其他功能增强和体验优化项

---

## 📝 备注

- ✅ 已完成项目已充分测试
- ⏳ 待优化项目已评估优先级
- 建议按优先级逐步实施
- 每个优化项都有明确的实现要点

---

## 📚 相关文档

- [完整优化计划](./OPTIMIZATION_PLAN_BY_MODULE.md)
- [已完成优化](./OPTIMIZATION_COMPLETED.md)
- [下一步优化](./OPTIMIZATION_NEXT_STEP.md)
- [迁移指南](./MIGRATION_GUIDE.md)

