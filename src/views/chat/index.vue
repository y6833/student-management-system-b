<template>
  <div class="chat-container">
    <div class="chat-header">
      <div class="header-left">
        <h2>AI 学习伙伴</h2>
        <el-tag v-if="isConnected" type="success" size="mini">已连接</el-tag>
        <el-tag v-else type="info" size="mini">未连接</el-tag>
      </div>
      <div class="header-right">
        <el-button
          type="text"
          icon="el-icon-refresh"
          @click="clearChat"
          size="small"
        >
          清空对话
        </el-button>
        <el-dropdown @command="handleQuickAction">
          <el-button type="text" size="small">
            快捷功能 <i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="help">学习建议</el-dropdown-item>
            <el-dropdown-item command="plan">制定学习计划</el-dropdown-item>
            <el-dropdown-item command="motivate">鼓励我</el-dropdown-item>
            <el-dropdown-item command="tips">学习技巧</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </div>

    <div class="chat-messages" ref="messagesContainer">
      <!-- 欢迎消息 -->
      <div v-if="messages.length === 0" class="welcome-message">
        <el-card shadow="never">
          <div class="welcome-content">
            <i class="el-icon-chat-line-square" style="font-size: 48px; color: #409eff;"></i>
            <h3>你好！我是你的AI学习伙伴</h3>
            <p>我可以帮助你：</p>
            <ul>
              <li>解答学习问题</li>
              <li>提供学习建议和方法</li>
              <li>制定学习计划</li>
              <li>鼓励和支持你</li>
            </ul>
            <p>开始对话吧！</p>
          </div>
        </el-card>
      </div>

      <!-- 消息列表 -->
      <div v-for="(message, index) in messages" :key="index" :class="['message', message.role]">
        <div class="message-avatar">
          <el-avatar :size="40"
                     :icon="message.role === 'user' ? 'el-icon-user' : 'el-icon-service'"
                     :class="message.role === 'assistant' ? 'assistant-avatar' : 'user-avatar'" />
        </div>
        <div class="message-content">
          <div class="message-header" v-if="message.role === 'user'">
            <span class="message-time">{{ formatTime(message.timestamp) }}</span>
          </div>
          <div class="message-text" v-html="formatMessage(message.content)"></div>
          <div class="message-footer" v-if="message.role === 'assistant'">
            <span class="message-time">{{ formatTime(message.timestamp) }}</span>
          </div>
        </div>
      </div>

      <!-- 加载提示 -->
      <div v-if="loading" class="message assistant">
        <div class="message-avatar">
          <el-avatar :size="40" icon="el-icon-service" class="assistant-avatar" />
        </div>
        <div class="message-content">
          <div class="message-text loading-text">
            <i class="el-icon-loading"></i> AI正在思考中...
          </div>
        </div>
      </div>
    </div>

    <div class="chat-input-container">
      <div class="input-actions">
        <el-button
          type="text"
          size="small"
          icon="el-icon-edit-outline"
          @click="showVoiceInput = !showVoiceInput"
        >
          语音输入
        </el-button>
      </div>
      <el-input
        v-model="inputMessage"
        type="textarea"
        :rows="3"
        placeholder="请输入您的问题或想要聊的内容..."
        :disabled="loading || !isConnected"
        @keyup.ctrl.enter.native="sendMessage"
        @keyup.enter.native="handleEnterKey"
        class="chat-textarea"
      />
      <div class="input-footer">
        <span class="input-hint">Ctrl + Enter 发送，Enter 换行</span>
        <el-button
          type="primary"
          :loading="loading"
          @click="sendMessage"
          class="send-button"
          :disabled="!inputMessage.trim() || !isConnected"
        >
          {{ loading ? '发送中...' : '发送' }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
  import SparkApi from '@/utils/sparkApi'
  import aiUtils from '@/utils/aiUtils'
  import { getUser } from '@/utils/storage'
  import logger from '@/utils/logger'

  export default {
    name: 'AIChat',
    data() {
      return {
        messages: [],
        inputMessage: '',
        loading: false,
        isConnected: false,
        reconnectStatus: '',
        messagesContainer: null,
        showVoiceInput: false,
        studentInfo: {},
        sparkApi: null,
        useAIMode: true // 使用AI增强模式
      }
    },
    created() {
      // 获取学生信息
      try {
        const user = getUser()
        if (user) {
          this.studentInfo = {
            name: user.username || user.name,
            grade: user.grade,
            className: user.className
          }
        }
      } catch (error) {
        logger.warn('获取用户信息失败', error)
      }

      // 初始化Spark API
      const APPID = process.env.VUE_APP_SPARK_APPID || ''
      const API_KEY = process.env.VUE_APP_SPARK_API_KEY || ''
      const API_SECRET = process.env.VUE_APP_SPARK_API_SECRET || ''

      if (APPID && API_KEY && API_SECRET) {
        this.sparkApi = new SparkApi(APPID, API_KEY, API_SECRET)
        this.initConnection()
      } else {
        this.$message.warning('AI服务未配置，部分功能可能不可用')
        this.useAIMode = false
      }
    },
    mounted() {
      this.$nextTick(() => {
        this.messagesContainer = this.$refs.messagesContainer
      })
    },
    beforeDestroy() {
      if (this.sparkApi) {
        this.sparkApi.close()
      }
    },
    methods: {
      // 初始化连接
      initConnection() {
        if (!this.sparkApi) return

        this.sparkApi.createConnection(
          this.handleMessage,
          this.handleError,
          this.handleClose,
          this.handleReconnect
        )

        // 等待连接建立
        const checkConnection = () => {
          if (this.sparkApi && this.sparkApi.isConnected()) {
            this.isConnected = true
            logger.info('WebSocket连接已建立')
          } else {
            setTimeout(checkConnection, 100)
          }
        }
        setTimeout(checkConnection, 500)
      },

      // 处理接收到的消息
      handleMessage(data) {
        if (data.header.code !== 0) {
          logger.error('WebSocket消息错误', data.header.message)
          this.$message.error(`消息错误: ${data.header.message || '未知错误'}`)
          this.loading = false
          return
        }

        const text = data.payload?.choices?.text?.[0]?.content
        if (text) {
          const lastMessage = this.messages[this.messages.length - 1]
          if (lastMessage && lastMessage.role === 'assistant') {
            lastMessage.content += text
          } else {
            this.messages.push({
              role: 'assistant',
              content: text,
              timestamp: Date.now()
            })
          }

          this.scrollToBottom()
        }

        if (data.header.status === 2) {
          this.loading = false
        }
      },

      // 处理连接错误
      handleError(error) {
        logger.error('WebSocket错误', error)
        this.loading = false
        this.isConnected = false
        this.$message.error('连接错误，正在尝试重连...')
      },

      // 处理连接关闭
      handleClose(event) {
        logger.warn('WebSocket连接已关闭', event)
        this.loading = false
        this.isConnected = false
        this.reconnectStatus = ''
      },

      // 处理重连成功
      handleReconnect() {
        logger.info('WebSocket重连成功')
        this.isConnected = true
        this.reconnectStatus = ''
        this.$message.success('连接已恢复')
      },

      // 发送消息
      async sendMessage() {
        if (!this.inputMessage.trim() || this.loading) return

        const userMessage = this.inputMessage.trim()
        this.inputMessage = ''

        // 添加用户消息
        this.messages.push({
          role: 'user',
          content: userMessage,
          timestamp: Date.now()
        })

        this.loading = true
        this.scrollToBottom()

        try {
          if (this.useAIMode && aiUtils) {
            // 使用AI增强模式（学习伙伴模式）
            const conversationHistory = this.messages.slice(0, -1).map(msg => ({
              role: msg.role,
              content: msg.content
            }))

            const response = await aiUtils.learningCompanionChat(
              userMessage,
              conversationHistory,
              this.studentInfo
            )

            this.messages.push({
              role: 'assistant',
              content: response,
              timestamp: Date.now()
            })
          } else if (this.sparkApi && this.isConnected) {
            // 使用原生Spark API
            const success = this.sparkApi.sendMessage(userMessage)
            if (!success) {
              this.$message.warning('消息发送失败，正在重试...')
              this.reconnectStatus = '正在重连...'
            }
            // 消息将通过handleMessage处理
          } else {
            // 如果都不可用，显示错误
            this.$message.error('AI服务不可用，请检查配置')
            this.loading = false
          }
        } catch (error) {
          logger.error('发送消息失败', error)
          this.$message.error('发送消息失败：' + (error.message || '未知错误'))
          this.loading = false
        }
      },

      // 处理Enter键
      handleEnterKey(event) {
        // 默认行为是换行，Ctrl+Enter才发送
        // 这里不做任何处理
      },

      // 清空对话
      clearChat() {
        this.$confirm('确定要清空所有对话记录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.messages = []
          this.$message.success('对话已清空')
        }).catch(() => {})
      },

      // 快捷功能
      async handleQuickAction(command) {
        let message = ''
        switch (command) {
        case 'help':
          message = '我需要一些学习建议，你能帮助我吗？'
          break
        case 'plan':
          message = '请帮我制定一份学习计划'
          break
        case 'motivate':
          message = '给我一些鼓励吧，我最近学习状态不太好'
          break
        case 'tips':
          message = '分享一些学习技巧和方法给我'
          break
        }

        if (message) {
          this.inputMessage = message
          await this.$nextTick()
          this.sendMessage()
        }
      },

      // 格式化消息内容（支持Markdown等）
      formatMessage(content) {
        if (!content) return ''
        // 简单的Markdown转HTML
        const html = content
          .replace(/\n/g, '<br>')
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')
          .replace(/`(.*?)`/g, '<code>$1</code>')

        return html
      },

      // 格式化时间
      formatTime(timestamp) {
        if (!timestamp) return ''
        const date = new Date(timestamp)
        const now = new Date()
        const diff = now - date

        if (diff < 60000) { // 1分钟内
          return '刚刚'
        } else if (diff < 3600000) { // 1小时内
          return Math.floor(diff / 60000) + '分钟前'
        } else if (diff < 86400000) { // 24小时内
          return Math.floor(diff / 3600000) + '小时前'
        } else {
          return date.toLocaleString('zh-CN', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          })
        }
      },

      // 滚动到底部
      scrollToBottom() {
        this.$nextTick(() => {
          if (this.messagesContainer) {
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight
          }
        })
      }
    }
  }
</script>

<style lang="scss" scoped>
  @import '@/styles/variables.scss';

  .chat-container {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: #f5f7fa;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    overflow: hidden;
  }

  .chat-header {
    padding: 16px 24px;
    background: #fff;
    border-bottom: 1px solid #e4e7ed;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      h2 {
        margin: 0;
        font-size: 18px;
        color: #303133;
        font-weight: 500;
      }
    }

    .header-right {
      display: flex;
      gap: 8px;
    }
  }

  .chat-messages {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
    background: #f5f7fa;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background: #c0c4cc;
      border-radius: 3px;
    }

    &::-webkit-scrollbar-track {
      background: #f5f7fa;
    }
  }

  .welcome-message {
    margin-bottom: 24px;

    .welcome-content {
      text-align: center;
      padding: 20px;

      h3 {
        margin: 16px 0;
        color: #303133;
      }

      ul {
        text-align: left;
        display: inline-block;
        margin: 16px 0;
        padding-left: 20px;
      }

      p {
        color: #606266;
        margin: 8px 0;
      }
    }
  }

  .message {
    display: flex;
    align-items: flex-start;
    margin-bottom: 24px;

    &.user {
      flex-direction: row-reverse;

      .message-content {
        margin-right: 12px;
        margin-left: 0;
        align-items: flex-end;
      }

      .message-text {
        background: #409eff;
        color: #fff;
        border-radius: 12px 2px 12px 12px;
      }
    }

    &.assistant {
      .message-text {
        background: #fff;
        color: #303133;
        border-radius: 2px 12px 12px 12px;
      }
    }
  }

  .message-avatar {
    flex-shrink: 0;

    .assistant-avatar {
      background: #409eff;
      color: #fff;
    }

    .user-avatar {
      background: #67c23a;
      color: #fff;
    }
  }

  .message-content {
    margin-left: 12px;
    max-width: 70%;
    display: flex;
    flex-direction: column;
  }

  .message-header,
  .message-footer {
    font-size: 12px;
    color: #909399;
    margin-bottom: 4px;
  }

  .message-footer {
    margin-top: 4px;
    margin-bottom: 0;
  }

  .message-text {
    padding: 12px 16px;
    font-size: 14px;
    line-height: 1.6;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    word-break: break-word;

    :deep(code) {
      background: rgba(0, 0, 0, 0.05);
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
    }

    :deep(strong) {
      font-weight: bold;
    }

    :deep(em) {
      font-style: italic;
    }

    &.loading-text {
      color: #909399;
    }
  }

  .chat-input-container {
    padding: 16px 20px;
    background: #fff;
    border-top: 1px solid #e4e7ed;
  }

  .input-actions {
    margin-bottom: 8px;
  }

  .chat-textarea {
    margin-bottom: 8px;

    :deep(.el-textarea__inner) {
      border-radius: 8px;
      resize: none;
      font-size: 14px;
      padding: 12px;
      line-height: 1.6;

      &:focus {
        box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
      }
    }
  }

  .input-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .input-hint {
    font-size: 12px;
    color: #909399;
  }

  .send-button {
    height: 36px;
    padding: 0 24px;
    font-size: 14px;
    border-radius: 8px;
  }

  // 响应式设计
  @media screen and (max-width: 768px) {
    .chat-container {
      border-radius: 0;
    }

    .message-content {
      max-width: 85%;
    }

    .chat-input-container {
      padding: 12px;
    }

    .chat-header {
      padding: 12px 16px;
    }
  }
</style>
