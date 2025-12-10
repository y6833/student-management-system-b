<template>
  <div class="ai-learning-path-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 智能学习路径规划</span>
      </div>

      <el-form :model="pathForm" label-width="120px" class="path-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="选择学生" required>
              <el-select v-model="pathForm.studentId"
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
            <el-form-item label="学科">
              <el-select v-model="pathForm.subject" placeholder="请选择学科" clearable>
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

        <el-form-item label="当前水平">
          <el-radio-group v-model="pathForm.currentLevel">
            <el-radio label="优秀">优秀</el-radio>
            <el-radio label="良好">良好</el-radio>
            <el-radio label="中等">中等</el-radio>
            <el-radio label="待提升">待提升</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="目标设定" required>
          <el-input
            v-model="pathForm.targetGoal"
            type="textarea"
            :rows="2"
            placeholder="请输入学习目标，如：提升数学成绩至90分以上、掌握所有基础知识点等"
          />
        </el-form-item>

        <el-form-item label="时间框架">
          <el-select v-model="pathForm.timeFrame" placeholder="请选择时间框架">
            <el-option label="1个月" value="1个月" />
            <el-option label="3个月" value="3个月" />
            <el-option label="6个月" value="6个月" />
            <el-option label="1学期" value="1学期" />
            <el-option label="1学年" value="1学年" />
          </el-select>
        </el-form-item>

        <el-form-item label="薄弱环节">
          <el-tag
            v-for="(point, index) in pathForm.weakPoints"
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

        <el-form-item label="优势">
          <el-tag
            v-for="(strength, index) in pathForm.strengths"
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

        <el-form-item>
          <el-button type="primary"
                     @click="handleGenerate"
                     :loading="generating"
                     size="medium">
            <i class="el-icon-magic-stick"></i> 生成学习路径
          </el-button>
          <el-button @click="resetForm" size="medium">重置</el-button>
          <el-button
            type="success"
            @click="handleSavePath"
            :disabled="!generatedPath"
            size="medium"
          >
            <i class="el-icon-document"></i> 保存路径
          </el-button>
          <el-button
            type="info"
            @click="handleExport"
            :disabled="!generatedPath"
            size="medium"
          >
            <i class="el-icon-download"></i> 导出路径
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 生成的学习路径 -->
      <el-card v-if="generatedPath" style="margin-top: 20px;">
        <div slot="header">
          <span>生成的学习路径</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="generating"
          >
            <i class="el-icon-refresh"></i> 重新生成
          </el-button>
        </div>
        <div class="path-content" v-html="formatPath(generatedPath)"></div>
      </el-card>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getStudentList } from '@/api/student'
  import { getSubjectList } from '@/api/course'
  import { identifyWeakPoints } from '@/api/learningDiagnosis'
  import logger from '@/utils/logger'

  export default {
    name: 'AILearningPath',
    data() {
      return {
        generating: false,
        pathForm: {
          studentId: '',
          studentName: '',
          subject: '',
          currentLevel: '中等',
          targetGoal: '',
          timeFrame: '1学期',
          weakPoints: [],
          strengths: []
        },
        studentOptions: [],
        subjectOptions: [],
        weakPointInput: '',
        weakPointInputVisible: false,
        strengthInput: '',
        strengthInputVisible: false,
        generatedPath: ''
      }
    },
    created() {
      this.loadStudents()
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
          this.pathForm.studentName = student.name
          // 可以自动加载学生的薄弱环节
          if (this.pathForm.subject) {
            await this.loadStudentWeakPoints(studentId, this.pathForm.subject)
          }
        }
      },

      // 加载学生薄弱环节
      async loadStudentWeakPoints(studentId, subjectId) {
        try {
          // 查找学科ID
          const subject = this.subjectOptions.find(s => s.name === subjectId || s.id === subjectId)
          if (!subject) return

          const res = await identifyWeakPoints(studentId, subject.id)
          if (res.code === 200 && res.data) {
            const weakPoints = res.data.map(item => item.knowledgeName || item.name)
            this.pathForm.weakPoints = [...new Set([...this.pathForm.weakPoints, ...weakPoints])]
          }
        } catch (error) {
          logger.warn('加载薄弱环节失败', error)
        }
      },

      // 添加薄弱环节
      showWeakPointInput() {
        this.weakPointInputVisible = true
        this.$nextTick(() => {
          this.$refs.weakPointInput.focus()
        })
      },

      addWeakPoint() {
        if (this.weakPointInput && !this.pathForm.weakPoints.includes(this.weakPointInput)) {
          this.pathForm.weakPoints.push(this.weakPointInput)
        }
        this.weakPointInput = ''
        this.weakPointInputVisible = false
      },

      removeWeakPoint(index) {
        this.pathForm.weakPoints.splice(index, 1)
      },

      // 添加优势
      showStrengthInput() {
        this.strengthInputVisible = true
        this.$nextTick(() => {
          this.$refs.strengthInput.focus()
        })
      },

      addStrength() {
        if (this.strengthInput && !this.pathForm.strengths.includes(this.strengthInput)) {
          this.pathForm.strengths.push(this.strengthInput)
        }
        this.strengthInput = ''
        this.strengthInputVisible = false
      },

      removeStrength(index) {
        this.pathForm.strengths.splice(index, 1)
      },

      // 生成学习路径
      async handleGenerate() {
        if (!this.pathForm.studentId) {
          this.$message.warning('请选择学生')
          return
        }
        if (!this.pathForm.targetGoal) {
          this.$message.warning('请输入学习目标')
          return
        }

        this.generating = true
        try {
          const pathParams = {
            studentName: this.pathForm.studentName,
            currentLevel: this.pathForm.currentLevel,
            targetGoal: this.pathForm.targetGoal,
            timeFrame: this.pathForm.timeFrame,
            weakPoints: this.pathForm.weakPoints,
            strengths: this.pathForm.strengths,
            subjects: this.pathForm.subject ? [this.pathForm.subject] : []
          }

          const path = await aiUtils.generateLearningPath(pathParams)
          this.generatedPath = path
          this.$message.success('学习路径生成成功！')
        } catch (error) {
          logger.error('生成学习路径失败', error)
          this.$message.error('生成学习路径失败：' + (error.message || '未知错误'))
        } finally {
          this.generating = false
        }
      },

      // 重新生成
      async handleRegenerate() {
        await this.handleGenerate()
      },

      // 格式化路径显示
      formatPath(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      // 重置表单
      resetForm() {
        this.pathForm = {
          studentId: '',
          studentName: '',
          subject: '',
          currentLevel: '中等',
          targetGoal: '',
          timeFrame: '1学期',
          weakPoints: [],
          strengths: []
        }
        this.generatedPath = ''
      },

      // 保存路径
      async handleSavePath() {
        // TODO: 实现保存到后端的逻辑
        this.$message.info('保存功能待实现，请先导出路径')
      },

      // 导出路径
      handleExport() {
        let content = 'AI 智能学习路径规划\n'
        content += `学生：${this.pathForm.studentName || ''}\n`
        content += `学科：${this.pathForm.subject || '全科'}\n`
        content += `目标：${this.pathForm.targetGoal || ''}\n`
        content += `时间框架：${this.pathForm.timeFrame || ''}\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.generatedPath

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI学习路径_${this.pathForm.studentName}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('学习路径已导出')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-learning-path-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .path-form {
    max-width: 1000px;
  }

  .path-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
  }
</style>

