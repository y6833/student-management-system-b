<template>
  <div class="ai-grading-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 作业批改助手</span>
      </div>

      <el-form :model="gradingForm" label-width="120px" class="grading-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="作业名称" required>
              <el-input v-model="gradingForm.assignmentName" placeholder="请输入作业名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="选择学生">
              <el-select v-model="gradingForm.studentId"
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
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="总分" required>
              <el-input-number
                v-model="gradingForm.totalScore"
                :min="0"
                :precision="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="得分">
              <el-input-number
                v-model="gradingForm.overallScore"
                :min="0"
                :max="gradingForm.totalScore"
                :precision="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">题目和答案</el-divider>

        <div v-for="(item, index) in gradingForm.questions" :key="index" class="question-item">
          <el-card>
            <div slot="header">
              <span>第 {{ index + 1 }} 题</span>
              <el-button
                type="text"
                style="float: right; color: #f56c6c;"
                @click="removeQuestion(index)"
                v-if="gradingForm.questions.length > 1"
              >
                <i class="el-icon-delete"></i> 删除
              </el-button>
            </div>
            <el-form-item label="题目内容">
              <el-input
                v-model="item.question"
                type="textarea"
                :rows="2"
                placeholder="请输入题目内容"
              />
            </el-form-item>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="正确答案">
                  <el-input
                    v-model="item.correctAnswer"
                    placeholder="请输入正确答案"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="学生答案">
                  <el-input
                    v-model="item.studentAnswer"
                    placeholder="请输入学生答案"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>
        </div>

        <el-form-item>
          <el-button type="success" @click="addQuestion" size="small">
            <i class="el-icon-plus"></i> 添加题目
          </el-button>
        </el-form-item>

        <el-form-item>
          <el-button type="primary"
                     @click="handleGenerate"
                     :loading="generating"
                     size="medium">
            <i class="el-icon-magic-stick"></i> 生成批改建议
          </el-button>
          <el-button @click="resetForm" size="medium">重置</el-button>
          <el-button
            type="info"
            @click="handleExport"
            :disabled="!generatedSuggestions"
            size="medium"
          >
            <i class="el-icon-download"></i> 导出批改建议
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 生成的批改建议 -->
      <el-card v-if="generatedSuggestions" style="margin-top: 20px;">
        <div slot="header">
          <span>生成的批改建议</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="generating"
          >
            <i class="el-icon-refresh"></i> 重新生成
          </el-button>
        </div>
        <div class="suggestions-content" v-html="formatSuggestions(generatedSuggestions)"></div>
      </el-card>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getStudentList } from '@/api/student'
  import logger from '@/utils/logger'

  export default {
    name: 'AIGrading',
    data() {
      return {
        generating: false,
        gradingForm: {
          assignmentName: '',
          studentId: '',
          studentName: '',
          totalScore: 100,
          overallScore: 0,
          questions: [
            {
              question: '',
              correctAnswer: '',
              studentAnswer: ''
            }
          ]
        },
        studentOptions: [],
        generatedSuggestions: ''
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
          this.gradingForm.studentName = student.name
        }
      },

      addQuestion() {
        this.gradingForm.questions.push({
          question: '',
          correctAnswer: '',
          studentAnswer: ''
        })
      },

      removeQuestion(index) {
        if (this.gradingForm.questions.length > 1) {
          this.gradingForm.questions.splice(index, 1)
        } else {
          this.$message.warning('至少需要一道题目')
        }
      },

      async handleGenerate() {
        if (!this.gradingForm.assignmentName) {
          this.$message.warning('请输入作业名称')
          return
        }

        const validQuestions = this.gradingForm.questions.filter(
          q => q.question && q.correctAnswer
        )

        if (validQuestions.length === 0) {
          this.$message.warning('请至少添加一道完整的题目（题目和正确答案）')
          return
        }

        this.generating = true
        try {
          const gradingParams = {
            assignmentName: this.gradingForm.assignmentName,
            studentName: this.gradingForm.studentName,
            questions: validQuestions.map(q => q.question),
            studentAnswers: validQuestions.map(q => q.studentAnswer || '未作答'),
            correctAnswers: validQuestions.map(q => q.correctAnswer),
            overallScore: this.gradingForm.overallScore,
            totalScore: this.gradingForm.totalScore
          }

          const suggestions = await aiUtils.generateGradingSuggestions(gradingParams)
          this.generatedSuggestions = suggestions
          this.$message.success('批改建议生成成功！')
        } catch (error) {
          logger.error('生成批改建议失败', error)
          this.$message.error('生成失败：' + (error.message || '未知错误'))
        } finally {
          this.generating = false
        }
      },

      async handleRegenerate() {
        await this.handleGenerate()
      },

      formatSuggestions(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      resetForm() {
        this.gradingForm = {
          assignmentName: '',
          studentId: '',
          studentName: '',
          totalScore: 100,
          overallScore: 0,
          questions: [
            {
              question: '',
              correctAnswer: '',
              studentAnswer: ''
            }
          ]
        }
        this.generatedSuggestions = ''
      },

      handleExport() {
        let content = 'AI 作业批改建议\n'
        content += `作业名称：${this.gradingForm.assignmentName || ''}\n`
        content += `学生：${this.gradingForm.studentName || ''}\n`
        content += `得分：${this.gradingForm.overallScore}/${this.gradingForm.totalScore}\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.generatedSuggestions

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI批改建议_${this.gradingForm.assignmentName || '作业'}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('批改建议已导出')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-grading-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .grading-form {
    max-width: 1000px;
  }

  .question-item {
    margin-bottom: 20px;
  }

  .suggestions-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
  }
</style>

