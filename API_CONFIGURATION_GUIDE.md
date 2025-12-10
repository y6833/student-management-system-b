# 讯飞星火API配置指南

## ⚠️ 当前状态

系统检测到：**讯飞星火API配置不完整**

这意味着AI功能将无法正常工作。请按照以下步骤完成配置。

---

## 📋 配置步骤

### 第一步：获取API密钥

1. **访问讯飞开放平台**
   - 网址：https://www.xfyun.cn/
   - 注册/登录账号

2. **创建应用**
   - 进入控制台
   - 创建新应用（选择"星火认知大模型"服务）
   - 获取以下三个密钥：
     - **AppID** (应用ID)
     - **API Key** (API密钥)
     - **API Secret** (API密钥)

3. **记录密钥**
   - 将这三个密钥保存好，后续需要填入配置文件

---

### 第二步：创建环境变量文件

在项目根目录创建 `.env.development` 文件：

#### 方法一：复制示例文件

```powershell
# 在项目根目录执行
copy .env.example .env.development
```

#### 方法二：手动创建

在项目根目录创建 `.env.development` 文件，内容如下：

```env
# API基础URL
VUE_APP_BASE_URL=http://localhost:9001/sms

# 请求超时时间（毫秒）
VUE_APP_TIMEOUT=10000

# 讯飞星火API配置（必填）
VUE_APP_SPARK_APPID=你的AppID
VUE_APP_SPARK_API_KEY=你的API_KEY
VUE_APP_SPARK_API_SECRET=你的API_SECRET
```

**重要**：将 `你的AppID`、`你的API_KEY`、`你的API_SECRET` 替换为实际值。

---

### 第三步：验证配置

配置完成后，**重启开发服务器**：

```bash
# 停止当前服务（Ctrl + C）
# 然后重新启动
npm run serve
# 或
yarn serve
```

启动后，控制台应该不再显示 `[WARN] 讯飞星火API配置不完整` 的警告。

---

## 🔍 验证配置是否生效

在浏览器开发者工具的控制台中，执行以下代码检查：

```javascript
console.log('APPID:', process.env.VUE_APP_SPARK_APPID)
console.log('API_KEY:', process.env.VUE_APP_SPARK_API_KEY ? '已配置' : '未配置')
console.log('API_SECRET:', process.env.VUE_APP_SPARK_API_SECRET ? '已配置' : '未配置')
```

如果所有值都显示已配置，说明配置成功。

---

## ⚠️ 注意事项

### 1. 文件位置
- ✅ 文件必须在**项目根目录**（与 `package.json` 同级）
- ✅ 文件名必须是 `.env.development`（开发环境）

### 2. 环境变量命名
- ✅ 必须以 `VUE_APP_` 开头
- ✅ 变量名必须大写
- ✅ 值不需要引号（除非值中包含空格）

### 3. 安全提示
- ⚠️ **不要**将 `.env.development` 或 `.env.production` 提交到Git仓库
- ✅ `.gitignore` 已配置，会自动忽略这些文件
- ✅ 可以提交 `.env.example` 作为模板

### 4. 重启服务
- 🔄 修改环境变量后，**必须重启**开发服务器才能生效
- 🔄 环境变量在构建时就被注入，运行时不支持动态修改

---

## 🆘 常见问题

### Q1: 修改后仍然提示配置不完整？
**A:** 
1. 检查文件名是否正确（`.env.development`）
2. 检查文件位置（项目根目录）
3. 检查变量名是否正确（`VUE_APP_SPARK_APPID` 等）
4. **重启开发服务器**

### Q2: 如何区分开发和生产环境？
**A:**
- 开发环境：使用 `.env.development`（`npm run serve`）
- 生产环境：使用 `.env.production`（`npm run build`）

### Q3: API密钥获取失败？
**A:**
- 确认账号已注册并登录
- 确认已创建应用
- 确认应用已开通"星火认知大模型"服务
- 联系讯飞开放平台客服

### Q4: 配置后AI功能仍无法使用？
**A:**
1. 检查网络连接
2. 检查API密钥是否正确
3. 检查API额度是否充足
4. 查看浏览器控制台是否有错误信息

---

## 📚 相关文档

- [环境变量配置说明](./ENV_SETUP.md)
- [AI功能使用指南](./AI_ALL_FEATURES_COMPLETE.md)

---

## ✅ 配置完成检查清单

- [ ] 已访问讯飞开放平台并注册账号
- [ ] 已创建应用并获取 AppID、API Key、API Secret
- [ ] 已在项目根目录创建 `.env.development` 文件
- [ ] 已填入正确的API密钥值
- [ ] 已重启开发服务器
- [ ] 控制台不再显示配置不完整的警告
- [ ] AI功能可以正常使用

---

**配置完成后，所有17个AI功能将可以正常使用！** 🎉

