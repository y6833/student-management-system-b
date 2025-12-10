# 环境变量配置说明

## 配置步骤

### 1. 创建环境变量文件

在项目根目录创建以下文件：

#### 开发环境（.env.development）
```env
# API基础URL
VUE_APP_BASE_URL=http://localhost:9001/sms

# 请求超时时间（毫秒）
VUE_APP_TIMEOUT=10000

# 讯飞API配置
VUE_APP_SPARK_APPID=your_appid
VUE_APP_SPARK_API_KEY=your_api_key
VUE_APP_SPARK_API_SECRET=your_api_secret
```

#### 生产环境（.env.production）
```env
# API基础URL
VUE_APP_BASE_URL=https://your-production-api.com/sms

# 请求超时时间（毫秒）
VUE_APP_TIMEOUT=15000

# 讯飞API配置（使用生产环境的密钥）
VUE_APP_SPARK_APPID=your_production_appid
VUE_APP_SPARK_API_KEY=your_production_api_key
VUE_APP_SPARK_API_SECRET=your_production_api_secret
```

### 2. 获取讯飞API密钥

1. 访问 [讯飞开放平台](https://www.xfyun.cn/)
2. 注册/登录账号
3. 创建应用获取 AppID、API Key 和 API Secret
4. 将密钥填入对应的环境变量文件

### 3. 注意事项

- ⚠️ **不要**将包含真实密钥的 `.env` 文件提交到Git仓库
- ✅ `.env` 相关文件已添加到 `.gitignore` 中
- ✅ 可以提交 `.env.example` 作为模板
- ✅ 每个环境使用不同的配置文件

### 4. 变量命名规则

- Vue CLI 项目要求环境变量必须以 `VUE_APP_` 开头
- 变量名使用大写字母和下划线
- 在代码中通过 `process.env.VUE_APP_XXX` 访问

### 5. 使用示例

```javascript
// 在代码中使用环境变量
const baseURL = process.env.VUE_APP_BASE_URL
const appId = process.env.VUE_APP_SPARK_APPID

// 如果变量不存在，使用默认值
const timeout = process.env.VUE_APP_TIMEOUT || 10000
```

## 常见问题

### Q: 修改环境变量后没有生效？
A: 需要重启开发服务器才能生效。

### Q: 如何区分开发和生产环境？
A: 
- `npm run serve` 会加载 `.env.development`
- `npm run build` 会加载 `.env.production`

### Q: 如何在代码中判断当前环境？
A: 使用 `process.env.NODE_ENV`，值为 `'development'` 或 `'production'`

