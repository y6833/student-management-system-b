<template>
  <div class="ai-tutoring-detail">
    <div class="page-header">
      <div class="header-left">
        <el-button icon="el-icon-back" @click="goBack">返回</el-button>
        <h2 v-if="tutoring">{{ tutoring.title }}</h2>
      </div>
      <div class="header-right">
        <el-tag v-if="tutoring" :type="tutoring.status === 'active' ? 'success' : 'info'">
          {{ tutoring.status === 'active' ? '进行中' : '已完成' }}
        </el-tag>
        <el-tag v-if="tutoring" type="primary" class="ml-10">
          {{ getTutoringTypeLabel(tutoring.type) }}
        </el-tag>
        <el-tag v-if="tutoring && tutoring.subjectId" class="ml-10">
          {{ getSubjectName(tutoring.subjectId) }}
        </el-tag>
      </div>
    </div>

    <div v-loading="loading" class="tutoring-container">
      <div v-if="tutoring" class="chat-container">
        <div class="chat-messages" ref="messagesContainer">
          <div v-for="(message, index) in messages" :key="index" :class="['message', message.role]">
            <div class="message-avatar">
              <el-avatar :size="40"
                         :icon="message.role === 'user' ? 'el-icon-user' : 'el-icon-service'"
                         :class="message.role === 'assistant' ? 'assistant-avatar' : 'user-avatar'" />
            </div>
            <div class="message-content">
              <div class="message-header">
                <span class="message-role">{{ message.role === 'user' ? '学生' : 'AI助手' }}</span>
                <span class="message-time">{{ formatDateTime(message.createTime) }}</span>
              </div>
              <div class="message-text" v-html="formatMessage(message.content)"></div>
            </div>
          </div>
        </div>

        <div class="chat-input-container" v-if="tutoring.status === 'active'">
          <el-input
            v-model="inputMessage"
            type="textarea"
            :rows="3"
            placeholder="输入消息..."
            :disabled="sending"
            @keyup.enter.native="handleSendMessage"
            class="chat-textarea"
          />
          <el-button
            type="primary"
            :loading="sending"
            @click="handleSendMessage"
            class="send-button"
            :disabled="!inputMessage.trim()"
          >
            {{ sending ? '发送中...' : '发送' }}
          </el-button>
        </div>

        <div class="chat-actions" v-if="tutoring.status === 'active'">
          <el-button type="success" @click="handleCompleteTutoring">完成会话</el-button>
        </div>
      </div>

      <div v-else class="empty-tutoring">
        <el-empty description="未找到辅导会话"/>
      </div>
    </div>
  </div>
</template>

<script>
  import { getSubjectList } from '@/api/course'
  import {
    getTutoring,
    getMessages,
    sendMessage,
    updateTutoringStatus,
    generateTutoringSummary
  } from '@/api/aiTutoring'
  import marked from 'marked'
  import hljs from 'highlight.js'
  import 'highlight.js/styles/github.css'
  import logger from '@/utils/logger'

  // 配置marked
  marked.setOptions({
    highlight: function (code, lang) {
      const language = hljs.getLanguage(lang) ? lang : 'plaintext'
      return hljs.highlight(code, { language }).value
    },
    langPrefix: 'hljs language-',
    breaks: true,
    gfm: true
  })

  export default {
    name: 'AiTutoringDetail',
    data() {
      return {
        tutoring: null,
        messages: [],
        subjects: [],
        inputMessage: '',
        loading: false,
        sending: false
      }
    },
    created() {
      this.fetchData()
      this.fetchSubjects()
    },
    mounted() {
      // 设置消息自动滚动到底部
      this.scrollToBottom()
    },
    updated() {
      // 更新后滚动到底部
      this.scrollToBottom()
    },
    methods: {
      // 获取数据
      async fetchData() {
        this.loading = true

        try {
          const tutoringId = this.$route.params.id

          // 获取辅导会话
          const tutoringResponse = await getTutoring(tutoringId)
          this.tutoring = tutoringResponse.data

          // 获取消息列表
          const messagesResponse = await getMessages(tutoringId)
          this.messages = messagesResponse.data
        } catch (error) {
          logger.error('获取数据失败', error)
          this.$message.error('获取数据失败')
        } finally {
          this.loading = false
        }
      },

      // 获取学科列表
      async fetchSubjects() {
        try {
          const response = await getSubjectList()
          this.subjects = response.data.map(subject => ({
            id: subject.id || subject,
            name: subject
          }))
        } catch (error) {
          logger.error('获取学科列表失败', error)
        }
      },

      // 处理发送消息
      async handleSendMessage() {
        if (!this.inputMessage.trim() || this.sending) return

        this.sending = true

        try {
          const response = await sendMessage(this.tutoring.id, this.inputMessage)

          // 清空输入
          this.inputMessage = ''

          // 刷新消息列表
          this.fetchData()
        } catch (error) {
          logger.error('发送消息失败', error)
          this.$message.error('发送消息失败')
        } finally {
          this.sending = false
        }
      },

      // 处理完成辅导会话
      async handleCompleteTutoring() {
        try {
          await this.$confirm('确认将该辅导会话标记为已完成？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          })

          await updateTutoringStatus(this.tutoring.id, 'completed')

          // 生成摘要
          await generateTutoringSummary(this.tutoring.id)

          this.$message.success('辅导会话已完成')

          // 刷新数据
          this.fetchData()
        } catch (error) {
          if (error !== 'cancel') {
            logger.error('完成辅导会话失败', error)
            this.$message.error('完成辅导会话失败')
          }
        }
      },

      // 获取会话类型标签
      getTutoringTypeLabel(type) {
        const typeMap = {
          'homework_help': '作业辅导',
          'concept_explanation': '概念讲解',
          'exam_preparation': '考试准备',
          'problem_solving': '解题辅导',
          'general': '通用辅导'
        }
        return typeMap[type] || type
      },

      // 获取学科名称
      getSubjectName(subjectId) {
        if (!subjectId) return '通用'
        const subject = this.subjects.find(s => s.id === subjectId)
        return subject ? subject.name : subjectId
      },

      // 格式化日期时间
      formatDateTime(dateTime) {
        if (!dateTime) return ''
        const date = new Date(dateTime)
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
      },

      // 格式化消息内容（支持Markdown）
      formatMessage(content) {
        if (!content) return ''
        return marked(content)
      },

      // 滚动到底部
      scrollToBottom() {
        this.$nextTick(() => {
          if (this.$refs.messagesContainer) {
            this.$refs.messagesContainer.scrollTop = this.$refs.messagesContainer.scrollHeight
          }
        })
      },

      // 返回上一页
      goBack() {
        this.$router.push({ name: 'AiTutoringManagement' })
      }
    }
  }
</script>

<style scoped>
.ai-tutoring-detail {
  padding: 20px;
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.header-right {
  display: flex;
  align-items: center;
}

.ml-10 {
  margin-left: 10px;
}

.tutoring-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chat-messages {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background: #f5f7fa;
}

.message {
  display: flex;
  align-items: flex-start;
  margin-bottom: 24px;
}

.message.user {
  flex-direction: row-reverse;
}

.message.user .message-content {
  margin-right: 12px;
  margin-left: 0;
}

.message.user .message-header {
  flex-direction: row-reverse;
}

.message-avatar {
  flex-shrink: 0;
}

.assistant-avatar {
  background: #409eff;
  color: #fff;
}

.user-avatar {
  background: #67c23a;
  color: #fff;
}

.message-content {
  margin-left: 12px;
  max-width: 70%;
}

.message-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 12px;
  color: #909399;
}

.message-text {
  padding: 12px 16px;
  background: #fff;
  color: #303133;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  word-break: break-word;
  line-height: 1.6;
}

.message.user .message-text {
  background: #ecf5ff;
}

.chat-input-container {
  padding: 20px;
  background: #fff;
  border-top: 1px solid #e4e7ed;
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.chat-textarea {
  flex: 1;
}

.send-button {
  height: 40px;
  padding: 0 24px;
}

.chat-actions {
  padding: 10px 20px;
  background: #fff;
  border-top: 1px solid #e4e7ed;
  text-align: right;
}

.empty-tutoring {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

/* 覆盖Markdown样式 */
:deep(.message-text) {
  overflow: auto;
}

:deep(.message-text pre) {
  margin: 10px 0;
  padding: 10px;
  border-radius: 5px;
  background-color: #f6f8fa;
  overflow: auto;
}

:deep(.message-text code) {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 85%;
}

:deep(.message-text p) {
  margin: 10px 0;
}

:deep(.message-text ul, .message-text ol) {
  padding-left: 20px;
  margin: 10px 0;
}

:deep(.message-text table) {
  border-collapse: collapse;
  margin: 10px 0;
  width: 100%;
}

:deep(.message-text th, .message-text td) {
  border: 1px solid #dfe2e5;
  padding: 6px 13px;
}

:deep(.message-text th) {
  background-color: #f6f8fa;
}
</style>
