<template>
  <div class="ai-exam-review-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 考前复习建议</span>
      </div>

      <el-form :model="reviewForm" label-width="120px" class="review-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="选择学生">
              <el-select v-model="reviewForm.studentId"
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
            <el-form-item label="选择考试" required>
              <el-select v-model="reviewForm.examId"
                         placeholder="请选择考试"
                         filterable
                         @change="handleExamChange">
                <el-option
                  v-for="item in examOptions"
                  :key="item.id"
                  :label="item.examName"
                  :value="item.id"
                  :disabled="isExamPast(item.examDate)"
                >
                  <span>{{ item.examName }}</span>
                  <span style="float: right; color: #8492a6; font-size: 13px">
                    {{ formatExamDate(item.examDate) }}
                  </span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="考试名称" required>
              <el-input v-model="reviewForm.examName" placeholder="请输入考试名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="考试日期" required>
              <el-date-picker
                v-model="reviewForm.examDate"
                type="date"
                placeholder="选择考试日期"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"
                style="width: 100%"
                @change="calculateDaysRemaining"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="剩余时间">
          <el-tag v-if="reviewForm.daysRemaining !== null" :type="getDaysTagType(reviewForm.daysRemaining)">
            {{ reviewForm.daysRemaining }} 天
          </el-tag>
          <span v-else style="color: #909399">请选择考试日期</span>
        </el-form-item>

        <el-form-item label="考试科目">
          <el-checkbox-group v-model="reviewForm.subjects">
            <el-checkbox v-for="item in subjectOptions" :key="item.id" :label="item.name">
              {{ item.name }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="当前水平">
          <el-radio-group v-model="reviewForm.currentLevel">
            <el-radio label="优秀">优秀</el-radio>
            <el-radio label="良好">良好</el-radio>
            <el-radio label="中等">中等</el-radio>
            <el-radio label="待提升">待提升</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="薄弱环节">
          <el-tag
            v-for="(point, index) in reviewForm.weakPoints"
            :key="index"
            closable
            @close="removeWeakPoint(index)"
            type="danger"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ point }}
          </el-tag>
          <el-input
            v-if="weakPointInputVisible"
            ref="weakPointInput"
            v-model="weakPointInput"
            @keyup.enter.native="addWeakPoint"
            @blur="addWeakPoint"
            size="small"
            style="width: 200px;"
            placeholder="输入后按回车"
          />
          <el-button
            v-else
            type="text"
            size="small"
            @click="showWeakPointInput"
          >
            + 添加薄弱环节
          </el-button>
        </el-form-item>

        <el-form-item>
          <el-button type="primary"
                     @click="handleGenerate"
                     :loading="generating"
                     size="medium">
            <i class="el-icon-magic-stick"></i> 生成复习计划
          </el-button>
          <el-button @click="resetForm" size="medium">重置</el-button>
          <el-button
            type="info"
            @click="handleExport"
            :disabled="!generatedPlan"
            size="medium"
          >
            <i class="el-icon-download"></i> 导出计划
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 生成的复习计划 -->
      <el-card v-if="generatedPlan" style="margin-top: 20px;">
        <div slot="header">
          <span>生成的复习计划</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="generating"
          >
            <i class="el-icon-refresh"></i> 重新生成
          </el-button>
        </div>
        <div class="plan-content" v-html="formatPlan(generatedPlan)"></div>
      </el-card>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getStudentList } from '@/api/student'
  import { getSubjectList } from '@/api/course'
  import { getExamList } from '@/api/examination'
  import { formatDate } from '@/utils/dateUtils'
  import { identifyWeakPoints } from '@/api/learningDiagnosis'
  import logger from '@/utils/logger'

  export default {
    name: 'AIExamReviewPlan',
    data() {
      return {
        generating: false,
        reviewForm: {
          studentId: '',
          studentName: '',
          examId: '',
          examName: '',
          examDate: '',
          daysRemaining: null,
          subjects: [],
          currentLevel: '中等',
          weakPoints: []
        },
        studentOptions: [],
        examOptions: [],
        subjectOptions: [],
        weakPointInput: '',
        weakPointInputVisible: false,
        generatedPlan: ''
      }
    },
    created() {
      this.loadStudents()
      this.loadExams()
      this.loadSubjects()
    },
    methods: {
      // 加载学生列表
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

      // 加载考试列表
      async loadExams() {
        try {
          const res = await getExamList()
          if (res.code === 200) {
            this.examOptions = res.data || []
          }
        } catch (error) {
          logger.error('加载考试列表失败', error)
        }
      },

      // 加载学科列表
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

      // 学生选择变化
      async handleStudentChange(studentId) {
        if (!studentId) return

        const student = this.studentOptions.find(s => s.id === studentId)
        if (student) {
          this.reviewForm.studentName = student.name
        }
      },

      // 考试选择变化
      handleExamChange(examId) {
        if (!examId) return

        const exam = this.examOptions.find(e => e.id === examId)
        if (exam) {
          this.reviewForm.examName = exam.examName
          this.reviewForm.examDate = exam.examDate
          this.calculateDaysRemaining()
        }
      },

      // 计算剩余天数
      calculateDaysRemaining() {
        if (!this.reviewForm.examDate) {
          this.reviewForm.daysRemaining = null
          return
        }

        const examDate = new Date(this.reviewForm.examDate)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        examDate.setHours(0, 0, 0, 0)

        const diffTime = examDate - today
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        this.reviewForm.daysRemaining = diffDays >= 0 ? diffDays : 0
      },

      // 判断考试是否已过去
      isExamPast(examDate) {
        if (!examDate) return false
        const date = new Date(examDate)
        const today = new Date()
        return date < today
      },

      // 格式化日期
      formatExamDate(date) {
        return formatDate(date, 'YYYY-MM-DD')
      },

      // 获取天数标签类型
      getDaysTagType(days) {
        if (days <= 7) return 'danger'
        if (days <= 30) return 'warning'
        return 'success'
      },

      // 添加薄弱环节
      showWeakPointInput() {
        this.weakPointInputVisible = true
        this.$nextTick(() => {
          this.$refs.weakPointInput.focus()
        })
      },

      addWeakPoint() {
        if (this.weakPointInput && !this.reviewForm.weakPoints.includes(this.weakPointInput)) {
          this.reviewForm.weakPoints.push(this.weakPointInput)
        }
        this.weakPointInput = ''
        this.weakPointInputVisible = false
      },

      removeWeakPoint(index) {
        this.reviewForm.weakPoints.splice(index, 1)
      },

      // 生成复习计划
      async handleGenerate() {
        if (!this.reviewForm.examName) {
          this.$message.warning('请输入考试名称')
          return
        }
        if (!this.reviewForm.examDate) {
          this.$message.warning('请选择考试日期')
          return
        }

        this.generating = true
        try {
          const reviewParams = {
            studentName: this.reviewForm.studentName,
            examName: this.reviewForm.examName,
            examDate: this.reviewForm.examDate,
            timeRemaining: this.reviewForm.daysRemaining,
            subjects: this.reviewForm.subjects,
            currentLevel: this.reviewForm.currentLevel,
            weakPoints: this.reviewForm.weakPoints,
            strongPoints: []
          }

          const plan = await aiUtils.generateExamReviewPlan(reviewParams)
          this.generatedPlan = plan
          this.$message.success('复习计划生成成功！')
        } catch (error) {
          logger.error('生成复习计划失败', error)
          this.$message.error('生成复习计划失败：' + (error.message || '未知错误'))
        } finally {
          this.generating = false
        }
      },

      // 重新生成
      async handleRegenerate() {
        await this.handleGenerate()
      },

      // 格式化计划显示
      formatPlan(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      // 重置表单
      resetForm() {
        this.reviewForm = {
          studentId: '',
          studentName: '',
          examId: '',
          examName: '',
          examDate: '',
          daysRemaining: null,
          subjects: [],
          currentLevel: '中等',
          weakPoints: []
        }
        this.generatedPlan = ''
      },

      // 导出计划
      handleExport() {
        let content = 'AI 考前复习计划\n'
        content += `学生：${this.reviewForm.studentName || ''}\n`
        content += `考试：${this.reviewForm.examName || ''}\n`
        content += `考试日期：${this.reviewForm.examDate || ''}\n`
        content += `剩余时间：${this.reviewForm.daysRemaining || 0} 天\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.generatedPlan

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI复习计划_${this.reviewForm.studentName || '学生'}_${this.reviewForm.examName || '考试'}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('复习计划已导出')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-exam-review-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .review-form {
    max-width: 1000px;
  }

  .plan-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
  }
</style>

