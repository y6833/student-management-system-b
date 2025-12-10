<template>
  <div class="error-page">
    <div class="error-content">
      <div class="error-icon">
        <i class="el-icon-lock" style="font-size: 120px; color: #E6A23C;"></i>
      </div>
      <h1 class="error-title">403</h1>
      <h2 class="error-subtitle">没有权限访问</h2>
      <p class="error-description">
        抱歉，您没有权限访问此页面。如有疑问，请联系管理员。
      </p>
      <div class="error-actions">
        <el-button type="primary" @click="goHome">返回首页</el-button>
        <el-button @click="goBack">返回上页</el-button>
      </div>
    </div>
  </div>
</template>

<script>
  export default {
    name: 'Error403',
    methods: {
      goHome() {
        this.$router.push('/home')
      },
      goBack() {
        this.$router.go(-1)
      }
    }
  }
</script>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.error-content {
  text-align: center;
  background: white;
  border-radius: 20px;
  padding: 60px 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  width: 100%;
}

.error-icon {
  margin-bottom: 30px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
  }
}

.error-title {
  font-size: 120px;
  font-weight: bold;
  color: #E6A23C;
  margin: 0;
  line-height: 1;
}

.error-subtitle {
  font-size: 32px;
  color: #303133;
  margin: 20px 0;
  font-weight: 500;
}

.error-description {
  font-size: 16px;
  color: #606266;
  margin: 20px 0 40px;
  line-height: 1.6;
}

.error-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
}
</style>

