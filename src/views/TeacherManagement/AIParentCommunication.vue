<template>
  <div class="ai-parent-communication-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 家校沟通助手</span>
      </div>

      <el-form :model="communicationForm" label-width="120px" class="communication-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="选择学生" required>
              <el-select v-model="communicationForm.studentId"
                         placeholder="请选择学生"
                         filterable
                         @change="handleStudentChange">
                <el-option
                  v-for="item in studentOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="消息类型" required>
              <el-select v-model="communicationForm.messageType" placeholder="请选择消息类型">
                <el-option label="成绩报告" value="成绩报告" />
                <el-option label="行为反馈" value="行为反馈" />
                <el-option label="活动通知" value="活动通知" />
                <el-option label="问题沟通" value="问题沟通" />
                <el-option label="表扬通知" value="表扬通知" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="紧急程度" required>
              <el-radio-group v-model="communicationForm.urgency">
                <el-radio label="一般">一般</el-radio>
                <el-radio label="重要">重要</el-radio>
                <el-radio label="紧急">紧急</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="学生表现">
          <el-input
            v-model="communicationForm.studentPerformance"
            type="textarea"
            :rows="3"
            placeholder="描述学生最近的表现情况，如：成绩变化、课堂表现、作业完成情况等"
          />
        </el-form-item>

        <el-form-item label="最近事件">
          <el-input
            v-model="communicationForm.recentEvents"
            type="textarea"
            :rows="2"
            placeholder="描述最近发生的重要事件"
          />
        </el-form-item>

        <el-form-item label="积极方面">
          <el-tag
            v-for="(aspect, index) in communicationForm.positiveAspects"
            :key="index"
            closable
            @close="removePositiveAspect(index)"
            type="success"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ aspect }}
          </el-tag>
          <el-input
            v-if="positiveAspectInputVisible"
            ref="positiveAspectInput"
            v-model="positiveAspectInput"
            @keyup.enter.native="addPositiveAspect"
            @blur="addPositiveAspect"
            size="small"
            style="width: 200px;"
            placeholder="输入后按回车"
          />
          <el-button
            v-else
            type="text"
            size="small"
            @click="showPositiveAspectInput"
          >
            + 添加积极方面
          </el-button>
        </el-form-item>

        <el-form-item label="关注事项">
          <el-tag
            v-for="(concern, index) in communicationForm.concerns"
            :key="index"
            closable
            @close="removeConcern(index)"
            type="warning"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ concern }}
          </el-tag>
          <el-input
            v-if="concernInputVisible"
            ref="concernInput"
            v-model="concernInput"
            @keyup.enter.native="addConcern"
            @blur="addConcern"
            size="small"
            style="width: 200px;"
            placeholder="输入后按回车"
          />
          <el-button
            v-else
            type="text"
            size="small"
            @click="showConcernInput"
          >
            + 添加关注事项
          </el-button>
        </el-form-item>

        <el-form-item label="建议">
          <el-input
            v-model="communicationForm.suggestions"
            type="textarea"
            :rows="2"
            placeholder="提供一些具体的建议或合作方向"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary"
                     @click="handleGenerate"
                     :loading="generating"
                     size="medium">
            <i class="el-icon-magic-stick"></i> 生成沟通消息
          </el-button>
          <el-button @click="resetForm" size="medium">重置</el-button>
          <el-button
            type="success"
            @click="handleCopy"
            :disabled="!generatedMessage"
            size="medium"
          >
            <i class="el-icon-document-copy"></i> 复制消息
          </el-button>
          <el-button
            type="info"
            @click="handleExport"
            :disabled="!generatedMessage"
            size="medium"
          >
            <i class="el-icon-download"></i> 导出消息
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 生成的沟通消息 -->
      <el-card v-if="generatedMessage" style="margin-top: 20px;">
        <div slot="header">
          <span>生成的家校沟通消息</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="generating"
          >
            <i class="el-icon-refresh"></i> 重新生成
          </el-button>
        </div>
        <div class="message-content" v-html="formatMessage(generatedMessage)"></div>
      </el-card>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getStudentList } from '@/api/student'
  import logger from '@/utils/logger'

  export default {
    name: 'AIParentCommunication',
    data() {
      return {
        generating: false,
        communicationForm: {
          studentId: '',
          studentName: '',
          messageType: '成绩报告',
          urgency: '一般',
          studentPerformance: '',
          recentEvents: '',
          positiveAspects: [],
          concerns: [],
          suggestions: ''
        },
        studentOptions: [],
        positiveAspectInput: '',
        positiveAspectInputVisible: false,
        concernInput: '',
        concernInputVisible: false,
        generatedMessage: ''
      }
    },
    created() {
      this.loadStudents()
    },
    methods: {
      async loadStudents() {
        try {
          const res = await getStudentList()
          if (res.code === 200) {
            this.studentOptions = res.data || []
          }
        } catch (error) {
          logger.error('加载学生列表失败', error)
        }
      },

      handleStudentChange(studentId) {
        if (!studentId) return
        const student = this.studentOptions.find(s => s.id === studentId)
        if (student) {
          this.communicationForm.studentName = student.name
        }
      },

      showPositiveAspectInput() {
        this.positiveAspectInputVisible = true
        this.$nextTick(() => {
          this.$refs.positiveAspectInput.focus()
        })
      },

      addPositiveAspect() {
        if (this.positiveAspectInput && !this.communicationForm.positiveAspects.includes(this.positiveAspectInput)) {
          this.communicationForm.positiveAspects.push(this.positiveAspectInput)
        }
        this.positiveAspectInput = ''
        this.positiveAspectInputVisible = false
      },

      removePositiveAspect(index) {
        this.communicationForm.positiveAspects.splice(index, 1)
      },

      showConcernInput() {
        this.concernInputVisible = true
        this.$nextTick(() => {
          this.$refs.concernInput.focus()
        })
      },

      addConcern() {
        if (this.concernInput && !this.communicationForm.concerns.includes(this.concernInput)) {
          this.communicationForm.concerns.push(this.concernInput)
        }
        this.concernInput = ''
        this.concernInputVisible = false
      },

      removeConcern(index) {
        this.communicationForm.concerns.splice(index, 1)
      },

      async handleGenerate() {
        if (!this.communicationForm.studentId) {
          this.$message.warning('请选择学生')
          return
        }

        this.generating = true
        try {
          const communicationParams = {
            studentName: this.communicationForm.studentName,
            messageType: this.communicationForm.messageType,
            urgency: this.communicationForm.urgency,
            studentPerformance: this.communicationForm.studentPerformance,
            recentEvents: this.communicationForm.recentEvents,
            positiveAspects: this.communicationForm.positiveAspects,
            concerns: this.communicationForm.concerns,
            suggestions: this.communicationForm.suggestions
          }

          const message = await aiUtils.generateParentCommunication(communicationParams)
          this.generatedMessage = message
          this.$message.success('沟通消息生成成功！')
        } catch (error) {
          logger.error('生成沟通消息失败', error)
          this.$message.error('生成失败：' + (error.message || '未知错误'))
        } finally {
          this.generating = false
        }
      },

      async handleRegenerate() {
        await this.handleGenerate()
      },

      formatMessage(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      handleCopy() {
        const text = this.generatedMessage.replace(/<br>/g, '\n')
        const textarea = document.createElement('textarea')
        textarea.value = text
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        this.$message.success('消息已复制到剪贴板')
      },

      resetForm() {
        this.communicationForm = {
          studentId: '',
          studentName: '',
          messageType: '成绩报告',
          urgency: '一般',
          studentPerformance: '',
          recentEvents: '',
          positiveAspects: [],
          concerns: [],
          suggestions: ''
        }
        this.generatedMessage = ''
      },

      handleExport() {
        let content = 'AI 家校沟通消息\n'
        content += `学生：${this.communicationForm.studentName || ''}\n`
        content += `消息类型：${this.communicationForm.messageType || ''}\n`
        content += `紧急程度：${this.communicationForm.urgency || ''}\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.generatedMessage.replace(/<br>/g, '\n')

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI家校沟通_${this.communicationForm.studentName || '学生'}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('消息已导出')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-parent-communication-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .communication-form {
    max-width: 1000px;
  }

  .message-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
  }
</style>

