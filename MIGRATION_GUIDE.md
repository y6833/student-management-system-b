# 代码迁移指南

本文档说明如何将现有代码迁移到新的工具类和最佳实践。

## 1. localStorage 迁移到 storage 工具类

### 替换规则

#### 获取用户信息
```javascript
// ❌ 旧代码
let user = JSON.parse(localStorage.getItem("user"));

// ✅ 新代码
import { getUser } from '@/utils/storage'
let user = getUser()
```

#### 设置数据
```javascript
// ❌ 旧代码
localStorage.setItem("key", JSON.stringify(value));

// ✅ 新代码
import { setStorage } from '@/utils/storage'
setStorage('key', value)
```

#### 删除数据
```javascript
// ❌ 旧代码
localStorage.removeItem("key");

// ✅ 新代码
import { removeStorage } from '@/utils/storage'
removeStorage('key')
```

#### 获取Token
```javascript
// ❌ 旧代码
const user = JSON.parse(localStorage.getItem("user"));
const token = user?.token;

// ✅ 新代码
import { getToken } from '@/utils/storage'
const token = getToken()
```

### 需要替换的文件

1. ✅ `src/views/UserManagement/Student.vue`
2. ⏳ `src/views/UserManagement/Teacher.vue` 
3. ⏳ `src/views/UserManagement/Person.vue`
4. ⏳ `src/views/UserManagement/Admin.vue`
5. ⏳ `src/views/TeacherManagement/Scores.vue`
6. ⏳ `src/views/AdminManagement/Files.vue`
7. ⏳ `src/views/AdminManagement/Courses.vue`
8. ⏳ `src/views/AdminManagement/Schedules.vue`
9. ⏳ `src/views/AdminManagement/Class.vue`
10. ⏳ `src/views/AdminManagement/Major.vue`
11. ⏳ `src/views/TeacherManagement/examination.vue`

---

## 2. moment 迁移到 dateUtils

### 替换规则

#### 导入语句
```javascript
// ❌ 旧代码
import moment from "moment";

// ✅ 新代码
import { formatDate, addTime, parseDate } from '@/utils/dateUtils'
```

#### 格式化日期
```javascript
// ❌ 旧代码
moment(date).format('YYYY-MM-DD')
moment(date).format('YYYY-MM-DD HH:mm:ss')

// ✅ 新代码
formatDate(date, 'YYYY-MM-DD')
formatDateTime(date, 'YYYY-MM-DD HH:mm:ss')
```

#### 日期计算
```javascript
// ❌ 旧代码
moment(date).add(1, "day")
moment(date).subtract(1, "month")

// ✅ 新代码
addTime(date, 1, "day")
subtractTime(date, 1, "month")
```

#### 日期比较
```javascript
// ❌ 旧代码
moment(date1).isBefore(moment(date2))
moment(date).isAfter(moment())

// ✅ 新代码
import { diff, isBeforeToday, isAfterToday } from '@/utils/dateUtils'
diff(date1, date2, 'day') < 0
isAfterToday(date)
```

#### 解析日期
```javascript
// ❌ 旧代码
moment(dateString, 'YYYY-MM-DD')

// ✅ 新代码
parseDate(dateString, 'YYYY-MM-DD')
```

#### 相对时间
```javascript
// ❌ 旧代码
moment(date).fromNow()

// ✅ 新代码
fromNow(date)
```

### 常用API对照表

| moment | dateUtils | 说明 |
|--------|-----------|------|
| `moment()` | `now()` | 当前时间 |
| `moment(date)` | `parseDate(date)` | 解析日期 |
| `moment(date).format()` | `formatDate(date, format)` | 格式化 |
| `moment(date).add(n, unit)` | `addTime(date, n, unit)` | 增加时间 |
| `moment(date).subtract(n, unit)` | `subtractTime(date, n, unit)` | 减少时间 |
| `moment(date1).diff(date2, unit)` | `diff(date1, date2, unit)` | 计算差值 |
| `moment(date).isValid()` | `isValid(date)` | 验证日期 |
| `moment(date).fromNow()` | `fromNow(date)` | 相对时间 |

### 需要替换的文件

1. ⏳ `src/views/UserManagement/Teacher.vue` (部分完成)
2. ⏳ `src/views/UserManagement/Student.vue`
3. ⏳ `src/views/UserManagement/Person.vue`
4. ⏳ `src/views/UserManagement/Admin.vue`
5. ⏳ `src/views/TeacherManagement/Scores.vue`
6. ⏳ `src/views/AdminManagement/Courses.vue`
7. ⏳ `src/views/AdminManagement/Schedules.vue`
8. ⏳ `src/views/AuthorityManagement/UserPermission.vue`
9. ⏳ `src/views/AdminManagement/Class.vue`
10. ⏳ `src/views/AdminManagement/Major.vue`
11. ⏳ `src/views/TeacherManagement/examination.vue`
12. ⏳ `src/views/TeacherManagement/Scores copy.vue`

---

## 3. console 迁移到 logger

### 替换规则

```javascript
// ❌ 旧代码
console.log('信息')
console.error('错误', error)
console.warn('警告')
console.info('提示')

// ✅ 新代码
import logger from '@/utils/logger'
logger.debug('信息')  // 开发环境才会输出
logger.error('错误', error)  // 生产环境也会输出
logger.warn('警告')
logger.info('提示')
```

### 日志级别

- `logger.debug()` - 开发环境调试信息
- `logger.info()` - 一般信息
- `logger.warn()` - 警告信息
- `logger.error()` - 错误信息（生产环境也会输出）

### 特殊用法

```javascript
// 性能测量
const endTime = logger.time('operation')
// ... 执行操作
endTime()

// 分组日志（开发环境）
logger.group('操作组', () => {
  logger.debug('操作1')
  logger.debug('操作2')
})
```

---

## 4. 批量替换命令（VSCode）

### 使用查找替换功能

1. 按 `Ctrl+Shift+H` 打开查找替换
2. 启用正则表达式模式（点击 `.*` 图标）

#### 替换localStorage

**查找**:
```regex
JSON\.parse\(localStorage\.getItem\(["']user["']\)\)
```

**替换**:
```javascript
getUser()
```

**注意事项**: 需要先添加导入语句

#### 替换moment导入

**查找**:
```regex
import moment from ["']moment["'];
```

**替换**:
```javascript
import { formatDate, addTime, parseDate } from '@/utils/dateUtils'
```

---

## 5. 检查清单

完成迁移后，请检查：

- [ ] 所有文件已添加正确的导入语句
- [ ] 移除了未使用的moment导入
- [ ] localStorage直接调用已全部替换
- [ ] console语句已替换为logger
- [ ] 代码功能测试通过
- [ ] 没有引入新的错误

---

## 6. 常见问题

### Q: dayjs返回的是对象，不是字符串？
A: 使用工具类的格式化方法，如 `formatDate()`, `formatDateTime()` 等。

### Q: moment的链式调用如何迁移？
A: dayjs不支持链式调用，需要拆分为多个步骤或使用工具类方法。

### Q: 如何判断日期是否有效？
A: 使用 `isValid(date)` 方法。

### Q: 生产环境为什么还有console输出？
A: `logger.error()` 在生产环境也会输出，这是预期的行为。如果需要完全禁用，可以调整日志级别。

---

## 7. 获取帮助

如果迁移过程中遇到问题：
1. 查看工具类的JSDoc注释
2. 参考已完成迁移的文件
3. 查看dayjs官方文档: https://day.js.org/

