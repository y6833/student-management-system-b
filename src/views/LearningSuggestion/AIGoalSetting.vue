<template>
  <div class="ai-goal-setting-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 学习目标设定助手</span>
      </div>

      <el-form :model="goalForm" label-width="120px" class="goal-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="选择学生" required>
              <el-select v-model="goalForm.studentId"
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
            <el-form-item label="时间框架" required>
              <el-select v-model="goalForm.timeFrame" placeholder="请选择时间框架">
                <el-option label="1个月" value="1个月" />
                <el-option label="3个月" value="3个月" />
                <el-option label="1学期" value="1学期" />
                <el-option label="1学年" value="1学年" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="当前水平">
          <el-radio-group v-model="goalForm.currentLevel">
            <el-radio label="优秀">优秀</el-radio>
            <el-radio label="良好">良好</el-radio>
            <el-radio label="中等">中等</el-radio>
            <el-radio label="待提升">待提升</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="目标/期望" required>
          <el-input
            v-model="goalForm.aspirations"
            type="textarea"
            :rows="3"
            placeholder="请输入学习目标或期望，如：数学成绩提升到90分以上、掌握所有基础知识点等"
          />
        </el-form-item>

        <el-form-item label="相关学科">
          <el-checkbox-group v-model="goalForm.subjects">
            <el-checkbox v-for="item in subjectOptions" :key="item.id" :label="item.name">
              {{ item.name }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="优势">
          <el-tag
            v-for="(strength, index) in goalForm.strengths"
            :key="index"
            closable
            @close="removeStrength(index)"
            type="success"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ strength }}
          </el-tag>
          <el-input
            v-if="strengthInputVisible"
            ref="strengthInput"
            v-model="strengthInput"
            @keyup.enter.native="addStrength"
            @blur="addStrength"
            size="small"
            style="width: 200px;"
            placeholder="输入后按回车"
          />
          <el-button
            v-else
            type="text"
            size="small"
            @click="showStrengthInput"
          >
            + 添加优势
          </el-button>
        </el-form-item>

        <el-form-item label="待改进领域">
          <el-tag
            v-for="(area, index) in goalForm.areasForImprovement"
            :key="index"
            closable
            @close="removeArea(index)"
            type="warning"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ area }}
          </el-tag>
          <el-input
            v-if="areaInputVisible"
            ref="areaInput"
            v-model="areaInput"
            @keyup.enter.native="addArea"
            @blur="addArea"
            size="small"
            style="width: 200px;"
            placeholder="输入后按回车"
          />
          <el-button
            v-else
            type="text"
            size="small"
            @click="showAreaInput"
          >
            + 添加待改进领域
          </el-button>
        </el-form-item>

        <el-form-item>
          <el-button type="primary"
                     @click="handleGenerate"
                     :loading="generating"
                     size="medium">
            <i class="el-icon-magic-stick"></i> 生成目标设定建议
          </el-button>
          <el-button @click="resetForm" size="medium">重置</el-button>
          <el-button
            type="info"
            @click="handleExport"
            :disabled="!generatedGoals"
            size="medium"
          >
            <i class="el-icon-download"></i> 导出目标计划
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 生成的目标设定建议 -->
      <el-card v-if="generatedGoals" style="margin-top: 20px;">
        <div slot="header">
          <span>生成的学习目标设定建议</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="generating"
          >
            <i class="el-icon-refresh"></i> 重新生成
          </el-button>
        </div>
        <div class="goals-content" v-html="formatGoals(generatedGoals)"></div>
      </el-card>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getStudentList } from '@/api/student'
  import { getSubjectList } from '@/api/course'
  import logger from '@/utils/logger'

  export default {
    name: 'AIGoalSetting',
    data() {
      return {
        generating: false,
        goalForm: {
          studentId: '',
          studentName: '',
          timeFrame: '1学期',
          currentLevel: '中等',
          aspirations: '',
          subjects: [],
          strengths: [],
          areasForImprovement: []
        },
        studentOptions: [],
        subjectOptions: [],
        strengthInput: '',
        strengthInputVisible: false,
        areaInput: '',
        areaInputVisible: false,
        generatedGoals: ''
      }
    },
    created() {
      this.loadStudents()
      this.loadSubjects()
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

      handleStudentChange(studentId) {
        if (!studentId) return
        const student = this.studentOptions.find(s => s.id === studentId)
        if (student) {
          this.goalForm.studentName = student.name
        }
      },

      showStrengthInput() {
        this.strengthInputVisible = true
        this.$nextTick(() => {
          this.$refs.strengthInput.focus()
        })
      },

      addStrength() {
        if (this.strengthInput && !this.goalForm.strengths.includes(this.strengthInput)) {
          this.goalForm.strengths.push(this.strengthInput)
        }
        this.strengthInput = ''
        this.strengthInputVisible = false
      },

      removeStrength(index) {
        this.goalForm.strengths.splice(index, 1)
      },

      showAreaInput() {
        this.areaInputVisible = true
        this.$nextTick(() => {
          this.$refs.areaInput.focus()
        })
      },

      addArea() {
        if (this.areaInput && !this.goalForm.areasForImprovement.includes(this.areaInput)) {
          this.goalForm.areasForImprovement.push(this.areaInput)
        }
        this.areaInput = ''
        this.areaInputVisible = false
      },

      removeArea(index) {
        this.goalForm.areasForImprovement.splice(index, 1)
      },

      async handleGenerate() {
        if (!this.goalForm.studentId) {
          this.$message.warning('请选择学生')
          return
        }
        if (!this.goalForm.aspirations) {
          this.$message.warning('请输入学习目标或期望')
          return
        }

        this.generating = true
        try {
          const goalParams = {
            studentName: this.goalForm.studentName,
            currentLevel: this.goalForm.currentLevel,
            aspirations: this.goalForm.aspirations,
            timeFrame: this.goalForm.timeFrame,
            subjects: this.goalForm.subjects,
            strengths: this.goalForm.strengths,
            areasForImprovement: this.goalForm.areasForImprovement
          }

          const goals = await aiUtils.generateLearningGoals(goalParams)
          this.generatedGoals = goals
          this.$message.success('目标设定建议生成成功！')
        } catch (error) {
          logger.error('生成目标设定建议失败', error)
          this.$message.error('生成失败：' + (error.message || '未知错误'))
        } finally {
          this.generating = false
        }
      },

      async handleRegenerate() {
        await this.handleGenerate()
      },

      formatGoals(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      resetForm() {
        this.goalForm = {
          studentId: '',
          studentName: '',
          timeFrame: '1学期',
          currentLevel: '中等',
          aspirations: '',
          subjects: [],
          strengths: [],
          areasForImprovement: []
        }
        this.generatedGoals = ''
      },

      handleExport() {
        let content = 'AI 学习目标设定建议\n'
        content += `学生：${this.goalForm.studentName || ''}\n`
        content += `时间框架：${this.goalForm.timeFrame || ''}\n`
        content += `目标：${this.goalForm.aspirations || ''}\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.generatedGoals

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI学习目标_${this.goalForm.studentName || '学生'}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('目标计划已导出')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-goal-setting-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .goal-form {
    max-width: 1000px;
  }

  .goals-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
  }
</style>

