<template>
  <div class="ai-writing-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 论文/报告写作助手</span>
      </div>

      <el-form :model="writingForm" label-width="120px" class="writing-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="写作类型" required>
              <el-select v-model="writingForm.writingType" placeholder="请选择写作类型">
                <el-option label="论文" value="论文" />
                <el-option label="报告" value="报告" />
                <el-option label="作文" value="作文" />
                <el-option label="总结" value="总结" />
                <el-option label="读后感" value="读后感" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学科">
              <el-select v-model="writingForm.subject" placeholder="请选择学科" filterable>
                <el-option
                  v-for="item in subjectOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="年级">
              <el-select v-model="writingForm.grade" placeholder="请选择年级">
                <el-option label="一年级" value="一年级" />
                <el-option label="二年级" value="二年级" />
                <el-option label="三年级" value="三年级" />
                <el-option label="四年级" value="四年级" />
                <el-option label="五年级" value="五年级" />
                <el-option label="六年级" value="六年级" />
                <el-option label="初一" value="初一" />
                <el-option label="初二" value="初二" />
                <el-option label="初三" value="初三" />
                <el-option label="高一" value="高一" />
                <el-option label="高二" value="高二" />
                <el-option label="高三" value="高三" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="字数要求">
              <el-input-number
                v-model="writingForm.wordCount"
                :min="200"
                :max="10000"
                :precision="0"
                style="width: 100%"
                placeholder="字数"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="主题/题目" required>
          <el-input
            v-model="writingForm.topic"
            placeholder="请输入写作主题或题目"
          />
        </el-form-item>

        <el-form-item label="写作要求">
          <el-input
            v-model="writingForm.requirements"
            type="textarea"
            :rows="4"
            placeholder="请输入具体的写作要求，如：论述某个观点、分析某个问题、描述某个事件等"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary"
                     @click="handleGenerate"
                     :loading="generating"
                     size="medium">
            <i class="el-icon-magic-stick"></i> 生成写作大纲
          </el-button>
          <el-button @click="resetForm" size="medium">重置</el-button>
          <el-button
            type="info"
            @click="handleExport"
            :disabled="!generatedOutline"
            size="medium"
          >
            <i class="el-icon-download"></i> 导出院纲
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 生成的写作大纲 -->
      <el-card v-if="generatedOutline" style="margin-top: 20px;">
        <div slot="header">
          <span>生成的写作大纲和指导</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="generating"
          >
            <i class="el-icon-refresh"></i> 重新生成
          </el-button>
        </div>
        <div class="outline-content" v-html="formatOutline(generatedOutline)"></div>
      </el-card>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getSubjectList } from '@/api/course'
  import logger from '@/utils/logger'

  export default {
    name: 'AIWritingAssistant',
    data() {
      return {
        generating: false,
        writingForm: {
          writingType: '论文',
          subject: '',
          grade: '',
          topic: '',
          wordCount: 1000,
          requirements: ''
        },
        subjectOptions: [],
        generatedOutline: ''
      }
    },
    created() {
      this.loadSubjects()
    },
    methods: {
      async loadSubjects() {
        try {
          const res = await getSubjectList()
          if (res.code === 200) {
            this.subjectOptions = res.data || []
          }
        } catch (error) {
          logger.error('加载学科列表失败', error)
        }
      },

      async handleGenerate() {
        if (!this.writingForm.topic) {
          this.$message.warning('请输入主题/题目')
          return
        }

        this.generating = true
        try {
          const writingParams = {
            topic: this.writingForm.topic,
            writingType: this.writingForm.writingType,
            requirements: this.writingForm.requirements,
            wordCount: this.writingForm.wordCount,
            grade: this.writingForm.grade,
            subject: this.writingForm.subject
          }

          const outline = await aiUtils.generateWritingOutline(writingParams)
          this.generatedOutline = outline
          this.$message.success('写作大纲生成成功！')
        } catch (error) {
          logger.error('生成写作大纲失败', error)
          this.$message.error('生成失败：' + (error.message || '未知错误'))
        } finally {
          this.generating = false
        }
      },

      async handleRegenerate() {
        await this.handleGenerate()
      },

      formatOutline(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      resetForm() {
        this.writingForm = {
          writingType: '论文',
          subject: '',
          grade: '',
          topic: '',
          wordCount: 1000,
          requirements: ''
        }
        this.generatedOutline = ''
      },

      handleExport() {
        let content = 'AI 写作大纲和指导\n'
        content += `写作类型：${this.writingForm.writingType || ''}\n`
        content += `主题：${this.writingForm.topic || ''}\n`
        content += `字数要求：${this.writingForm.wordCount || ''}字\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.generatedOutline

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI写作大纲_${this.writingForm.topic || '写作'}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('写作大纲已导出')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-writing-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .writing-form {
    max-width: 1000px;
  }

  .outline-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
  }
</style>

