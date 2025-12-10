<template>
  <div class="ai-classroom-questions-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 课堂互动问题生成</span>
      </div>

      <el-form :model="questionForm" label-width="120px" class="question-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="学科">
              <el-select v-model="questionForm.subject" placeholder="请选择学科" filterable>
                <el-option
                  v-for="item in subjectOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="年级">
              <el-select v-model="questionForm.grade" placeholder="请选择年级">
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
        </el-row>

        <el-form-item label="课程内容" required>
          <el-input
            v-model="questionForm.courseContent"
            type="textarea"
            :rows="4"
            placeholder="请输入课程内容或主题，AI将基于此生成互动问题"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="问题数量" required>
              <el-input-number
                v-model="questionForm.count"
                :min="3"
                :max="15"
                :precision="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="难度">
              <el-select v-model="questionForm.difficulty" placeholder="请选择难度">
                <el-option label="简单" value="简单" />
                <el-option label="中等" value="中等" />
                <el-option label="困难" value="困难" />
                <el-option label="混合" value="混合" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="问题类型">
              <el-select v-model="questionForm.questionType" placeholder="请选择类型">
                <el-option label="知识性" value="知识性" />
                <el-option label="思考性" value="思考性" />
                <el-option label="应用性" value="应用性" />
                <el-option label="混合型" value="混合型" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="课堂时长（分钟）">
              <el-input-number
                v-model="questionForm.duration"
                :min="20"
                :max="120"
                :precision="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="知识点">
          <el-tag
            v-for="(point, index) in questionForm.knowledgePoints"
            :key="index"
            closable
            @close="removeKnowledgePoint(index)"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ point }}
          </el-tag>
          <el-input
            v-if="knowledgePointInputVisible"
            ref="knowledgePointInput"
            v-model="knowledgePointInput"
            @keyup.enter.native="addKnowledgePoint"
            @blur="addKnowledgePoint"
            size="small"
            style="width: 200px;"
            placeholder="输入后按回车"
          />
          <el-button
            v-else
            type="text"
            size="small"
            @click="showKnowledgePointInput"
          >
            + 添加知识点
          </el-button>
        </el-form-item>

        <el-form-item>
          <el-button type="primary"
                     @click="handleGenerate"
                     :loading="generating"
                     size="medium">
            <i class="el-icon-magic-stick"></i> 生成互动问题
          </el-button>
          <el-button @click="resetForm" size="medium">重置</el-button>
          <el-button
            type="info"
            @click="handleExport"
            :disabled="!generatedQuestions"
            size="medium"
          >
            <i class="el-icon-download"></i> 导出问题
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 生成的问题 -->
      <el-card v-if="generatedQuestions" style="margin-top: 20px;">
        <div slot="header">
          <span>生成的课堂互动问题（共 {{ questionForm.count }} 个）</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="generating"
          >
            <i class="el-icon-refresh"></i> 重新生成
          </el-button>
        </div>
        <div class="questions-content" v-html="formatQuestions(generatedQuestions)"></div>
      </el-card>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getSubjectList } from '@/api/course'
  import logger from '@/utils/logger'

  export default {
    name: 'AIClassroomQuestions',
    data() {
      return {
        generating: false,
        questionForm: {
          subject: '',
          grade: '',
          courseContent: '',
          count: 5,
          difficulty: '中等',
          questionType: '混合型',
          duration: 45,
          knowledgePoints: []
        },
        subjectOptions: [],
        knowledgePointInput: '',
        knowledgePointInputVisible: false,
        generatedQuestions: ''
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

      showKnowledgePointInput() {
        this.knowledgePointInputVisible = true
        this.$nextTick(() => {
          this.$refs.knowledgePointInput.focus()
        })
      },

      addKnowledgePoint() {
        if (this.knowledgePointInput && !this.questionForm.knowledgePoints.includes(this.knowledgePointInput)) {
          this.questionForm.knowledgePoints.push(this.knowledgePointInput)
        }
        this.knowledgePointInput = ''
        this.knowledgePointInputVisible = false
      },

      removeKnowledgePoint(index) {
        this.questionForm.knowledgePoints.splice(index, 1)
      },

      async handleGenerate() {
        if (!this.questionForm.courseContent) {
          this.$message.warning('请输入课程内容')
          return
        }

        this.generating = true
        try {
          const questionParams = {
            courseContent: this.questionForm.courseContent,
            knowledgePoints: this.questionForm.knowledgePoints,
            difficulty: this.questionForm.difficulty,
            questionType: this.questionForm.questionType,
            count: this.questionForm.count,
            grade: this.questionForm.grade,
            duration: this.questionForm.duration
          }

          const questions = await aiUtils.generateClassroomQuestions(questionParams)
          this.generatedQuestions = questions
          this.$message.success('互动问题生成成功！')
        } catch (error) {
          logger.error('生成互动问题失败', error)
          this.$message.error('生成失败：' + (error.message || '未知错误'))
        } finally {
          this.generating = false
        }
      },

      async handleRegenerate() {
        await this.handleGenerate()
      },

      formatQuestions(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      resetForm() {
        this.questionForm = {
          subject: '',
          grade: '',
          courseContent: '',
          count: 5,
          difficulty: '中等',
          questionType: '混合型',
          duration: 45,
          knowledgePoints: []
        }
        this.generatedQuestions = ''
      },

      handleExport() {
        let content = 'AI 课堂互动问题\n'
        content += `学科：${this.questionForm.subject || ''}\n`
        content += `年级：${this.questionForm.grade || ''}\n`
        content += `课程内容：${this.questionForm.courseContent || ''}\n`
        content += `问题数量：${this.questionForm.count || 0}个\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.generatedQuestions

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI课堂互动问题_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('问题已导出')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-classroom-questions-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .question-form {
    max-width: 1000px;
  }

  .questions-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
  }
</style>

