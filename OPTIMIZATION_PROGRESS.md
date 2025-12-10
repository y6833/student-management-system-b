# 优化进度报告

## ✅ 已完成的工作（第一阶段）

### 1. 依赖管理 ✅
- [x] **升级Axios**: 从 `0.25.0` 升级到 `^1.6.0`
- [x] **移除moment依赖**: 已从 `package.json` 中移除

### 2. 工具类创建 ✅
- [x] **日期工具类** (`src/utils/dateUtils.js`): 
  - 基于dayjs提供统一的日期处理方法
  - 包含格式化、解析、计算等常用方法
  - 支持中文本地化
  
- [x] **日志工具类** (`src/utils/logger.js`):
  - 统一日志输出管理
  - 生产环境自动禁用debug/info日志
  - 支持日志级别配置
  - 生产环境错误上报接口预留

### 3. WebSocket优化 ✅
- [x] **自动重连机制** (`src/utils/sparkApi.js`):
  - 实现指数退避重连算法
  - 最大重连次数: 5次
  - 自动重连延迟: 1秒到30秒递增
  - 连接状态管理
  - 手动关闭支持

- [x] **聊天组件优化** (`src/views/chat/index.vue`):
  - 使用新的WebSocket API
  - 连接状态显示
  - 重连状态提示
  - 使用日志工具替代console

### 4. 存储工具类集成 ✅
- [x] **路由守卫** (`src/router/index.js`): 使用storage工具类
- [x] **请求拦截器** (`src/utils/request.js`): 使用storage工具类和jsonUtils
- [x] **Header组件** (`src/components/Header.vue`): 使用storage工具类
- [x] **Aside组件** (`src/components/Aside.vue`): 使用storage工具类
- [x] **Login组件** (`src/views/Login.vue`): 使用storage工具类
- [x] **Store** (`src/store/index.js`): 使用storage工具类

## ⏳ 待完成的工作

### 1. 替换localStorage直接调用
以下文件仍需要替换为storage工具类：

1. `src/views/UserManagement/Teacher.vue` (第570行)
2. `src/views/UserManagement/Student.vue` (第581行)
3. `src/views/UserManagement/Person.vue` (第219行)
4. `src/views/UserManagement/Admin.vue` (第477行)
5. `src/views/TeacherManagement/Scores.vue` (第634行)
6. `src/views/AdminManagement/Files.vue` (第244行)
7. `src/views/AdminManagement/Courses.vue` (第351行)
8. `src/views/AdminManagement/Schedules.vue` (第545行)
9. `src/views/AdminManagement/Class.vue` (第443行)
10. `src/views/AdminManagement/Major.vue` (第228行)
11. `src/views/TeacherManagement/examination.vue` (第435行)

**替换方式**:
```javascript
// 旧代码
let user = JSON.parse(localStorage.getItem("user"));

// 新代码
import { getUser } from '@/utils/storage'
let user = getUser()
```

### 2. 替换moment为dayjs
以下文件需要替换moment为dateUtils：

1. `src/views/UserManagement/Teacher.vue`
2. `src/views/UserManagement/Student.vue`
3. `src/views/UserManagement/Person.vue`
4. `src/views/UserManagement/Admin.vue`
5. `src/views/TeacherManagement/Scores.vue`
6. `src/views/AdminManagement/Courses.vue`
7. `src/views/AdminManagement/Schedules.vue`
8. `src/views/AuthorityManagement/UserPermission.vue`
9. `src/views/AdminManagement/Class.vue`
10. `src/views/AdminManagement/Major.vue`
11. `src/views/TeacherManagement/examination.vue`
12. `src/views/TeacherManagement/Scores copy.vue`

**替换方式**:
```javascript
// 旧代码
import moment from "moment"
moment(date).format('YYYY-MM-DD')
moment(date).add(1, "day")

// 新代码
import { formatDate, addTime } from '@/utils/dateUtils'
formatDate(date, 'YYYY-MM-DD')
addTime(date, 1, 'day')
```

### 3. 清理console语句
需要将所有 `console.log/error/warn` 替换为日志工具类：
- 93处console语句需要处理

**替换方式**:
```javascript
// 旧代码
console.log('信息')
console.error('错误', error)
console.warn('警告')

// 新代码
import logger from '@/utils/logger'
logger.debug('信息')
logger.error('错误', error)
logger.warn('警告')
```

### 4. 配置ESLint
- [ ] 创建 `.eslintrc.js`
- [ ] 配置Vue相关规则
- [ ] 添加到package.json scripts

## 📊 完成度统计

- **依赖管理**: 100% ✅
- **工具类创建**: 100% ✅
- **WebSocket优化**: 100% ✅
- **存储工具类集成**: 45% (5/11核心文件完成)
- **日期工具替换**: 0% (待开始)
- **日志工具替换**: 0% (待开始)
- **ESLint配置**: 0% (待开始)

**总体进度**: 约 35%

## 🎯 下一步计划

### 立即执行（高优先级）
1. 批量替换剩余文件的localStorage调用（11个文件）
2. 批量替换moment为dateUtils（12个文件）
3. 配置ESLint

### 后续执行（中优先级）
4. 清理console语句（93处）
5. 测试所有更改的功能
6. 文档更新

## 📝 注意事项

1. **moment替换**: dayjs的API与moment基本相同，但有一些差异需要注意：
   - `moment()` → `dayjs()` 或使用工具类的 `now()`
   - `moment(date).format()` → `formatDate(date, format)`
   - `moment(date).add(value, unit)` → `addTime(date, value, unit)`

2. **localStorage替换**: 确保所有使用localStorage的地方都通过工具类，避免直接操作

3. **日志替换**: 生产环境会自动禁用debug/info日志，但error日志仍会输出

4. **测试**: 每次替换后应该测试相关功能，确保没有破坏现有功能

