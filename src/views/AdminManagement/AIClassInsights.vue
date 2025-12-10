<template>
  <div class="ai-class-insights-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 班级管理洞察</span>
      </div>

      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="年级">
          <el-select v-model="filterForm.grade"
                     placeholder="请选择年级"
                     clearable
                     @change="handleGradeChange">
            <el-option
              v-for="item in gradeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="班级" required>
          <el-select v-model="filterForm.classId" placeholder="请选择班级" filterable>
            <el-option
              v-for="item in classOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleAnalyze" :loading="analyzing">
            <i class="el-icon-magic-stick"></i> 生成班级洞察
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 班级概览 -->
      <el-card v-if="classOverview" style="margin-bottom: 20px;">
        <div slot="header">
          <span>班级概览</span>
        </div>
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="overview-item">
              <div class="overview-label">学生总数</div>
              <div class="overview-value">{{ classOverview.studentCount }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="overview-item">
              <div class="overview-label">平均分</div>
              <div class="overview-value" :class="getScoreClass(classOverview.averageScore)">
                {{ classOverview.averageScore || '-' }}
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="overview-item">
              <div class="overview-label">优秀学生</div>
              <div class="overview-value success">{{ classOverview.outstandingCount || 0 }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="overview-item">
              <div class="overview-label">需关注学生</div>
              <div class="overview-value danger">{{ classOverview.strugglingCount || 0 }}</div>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- AI洞察报告 -->
      <el-card v-if="insightsResult" style="margin-bottom: 20px;">
        <div slot="header">
          <span>AI 班级管理洞察报告</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="analyzing"
          >
            <i class="el-icon-refresh"></i> 重新生成
          </el-button>
        </div>
        <div class="insights-content" v-html="formatInsights(insightsResult)"></div>
      </el-card>

      <!-- 学生列表 -->
      <el-card v-if="studentList.length > 0" style="margin-bottom: 20px;">
        <div slot="header">
          <span>班级学生列表</span>
        </div>
        <el-table :data="studentList" border>
          <el-table-column prop="studentId" label="学号" width="120" />
          <el-table-column prop="name" label="姓名" width="120" />
          <el-table-column prop="averageScore"
                           label="平均分"
                           width="100"
                           align="center">
            <template slot-scope="scope">
              <span :class="getScoreClass(scope.row.averageScore)">
                {{ scope.row.averageScore || '-' }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template slot-scope="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ scope.row.status }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button
          type="info"
          @click="handleExport"
          :disabled="!insightsResult"
        >
          <i class="el-icon-download"></i> 导出洞察报告
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getGradeList, getClassListBygradeId } from '@/api/class'
  import { getStuScorePage } from '@/api/scores'
  import logger from '@/utils/logger'

  export default {
    name: 'AIClassInsights',
    data() {
      return {
        analyzing: false,
        filterForm: {
          grade: '',
          classId: ''
        },
        gradeOptions: [],
        classOptions: [],
        classOverview: null,
        studentList: [],
        insightsResult: ''
      }
    },
    created() {
      this.loadGrades()
    },
    methods: {
      // 加载年级列表
      async loadGrades() {
        try {
          const res = await getGradeList()
          if (res.code === 200) {
            this.gradeOptions = (res.data || []).map(item => ({
              label: item.name,
              value: item.id
            }))
          }
        } catch (error) {
          logger.error('加载年级列表失败', error)
        }
      },

      // 年级选择变化
      async handleGradeChange() {
        await this.loadClasses()
      },

      // 加载班级列表
      async loadClasses() {
        if (!this.filterForm.grade) {
          this.classOptions = []
          return
        }
        try {
          const res = await getClassListBygradeId({ gradeId: this.filterForm.grade })
          if (res.code === 200) {
            this.classOptions = res.data || []
          }
        } catch (error) {
          logger.error('加载班级列表失败', error)
        }
      },

      // 加载班级学生数据
      async loadClassStudents() {
        if (!this.filterForm.classId) return

        try {
          const params = {
            pageNum: 1,
            pageSize: 1000, // 获取所有学生
            classId: this.filterForm.classId
          }

          const res = await getStuScorePage(params)
          if (res.code === 200 && res.data) {
            this.studentList = res.data.records || []

            // 计算班级概览
            this.calculateClassOverview()
          }
        } catch (error) {
          logger.error('加载班级学生数据失败', error)
        }
      },

      // 计算班级概览
      calculateClassOverview() {
        const students = this.studentList
        const studentCount = students.length

        // 计算平均分
        const scores = students
          .map(s => s.averageScore)
          .filter(score => score !== null && score !== undefined)
        const averageScore = scores.length > 0
          ? (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1)
          : null

        // 分类学生
        const outstandingStudents = students.filter(s => s.averageScore >= 85)
        const strugglingStudents = students.filter(s => s.averageScore < 60)

        // 标记学生状态
        students.forEach(student => {
          if (student.averageScore >= 85) {
            student.status = '优秀'
          } else if (student.averageScore >= 75) {
            student.status = '良好'
          } else if (student.averageScore >= 60) {
            student.status = '合格'
          } else {
            student.status = '待提升'
          }
        })

        // 识别共性问题（简化版）
        const commonProblems = []
        if (strugglingStudents.length / studentCount > 0.3) {
          commonProblems.push('班级整体成绩偏低，需要加强基础教学')
        }
        if (scores.some(score => score < 60)) {
          commonProblems.push('存在不及格学生，需要重点关注')
        }

        this.classOverview = {
          studentCount,
          averageScore,
          outstandingCount: outstandingStudents.length,
          strugglingCount: strugglingStudents.length,
          outstandingStudents: outstandingStudents.slice(0, 5).map(s => s.name),
          strugglingStudents: strugglingStudents.slice(0, 5).map(s => s.name),
          commonProblems
        }
      },

      // 生成班级洞察
      async handleAnalyze() {
        if (!this.filterForm.classId) {
          this.$message.warning('请选择班级')
          return
        }

        // 先加载学生数据
        await this.loadClassStudents()

        if (this.studentList.length === 0) {
          this.$message.warning('该班级暂无学生数据')
          return
        }

        this.analyzing = true
        try {
          const selectedClass = this.classOptions.find(c => c.id === this.filterForm.classId)
          const selectedGrade = this.gradeOptions.find(g => g.value === this.filterForm.grade)

          const classParams = {
            className: selectedClass ? selectedClass.name : '未知班级',
            grade: selectedGrade ? selectedGrade.label : '未知',
            studentCount: this.classOverview.studentCount,
            averageScore: this.classOverview.averageScore,
            scoreDistribution: this.getScoreDistribution(),
            commonProblems: this.classOverview.commonProblems,
            outstandingStudents: this.classOverview.outstandingStudents,
            strugglingStudents: this.classOverview.strugglingStudents
          }

          const result = await aiUtils.generateClassInsights(classParams)
          this.insightsResult = result
          this.$message.success('班级洞察生成成功！')
        } catch (error) {
          logger.error('生成班级洞察失败', error)
          this.$message.error('生成班级洞察失败：' + (error.message || '未知错误'))
        } finally {
          this.analyzing = false
        }
      },

      // 获取成绩分布描述
      getScoreDistribution() {
        const students = this.studentList
        const excellent = students.filter(s => s.averageScore >= 90).length
        const good = students.filter(s => s.averageScore >= 80 && s.averageScore < 90).length
        const pass = students.filter(s => s.averageScore >= 60 && s.averageScore < 80).length
        const fail = students.filter(s => s.averageScore < 60).length

        return `优秀(${excellent}人)、良好(${good}人)、合格(${pass}人)、待提升(${fail}人)`
      },

      // 重新生成
      async handleRegenerate() {
        await this.handleAnalyze()
      },

      // 格式化洞察结果
      formatInsights(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      // 获取分数样式类
      getScoreClass(score) {
        if (!score && score !== 0) return ''
        if (score >= 90) return 'score-excellent'
        if (score >= 80) return 'score-good'
        if (score >= 60) return 'score-pass'
        return 'score-fail'
      },

      // 获取状态类型
      getStatusType(status) {
        const types = {
          '优秀': 'success',
          '良好': 'primary',
          '合格': 'warning',
          '待提升': 'danger'
        }
        return types[status] || 'info'
      },

      // 重置筛选
      resetFilter() {
        this.filterForm = {
          grade: '',
          classId: ''
        }
        this.classOptions = []
        this.classOverview = null
        this.studentList = []
        this.insightsResult = ''
      },

      // 导出洞察报告
      handleExport() {
        if (!this.insightsResult) return

        const selectedClass = this.classOptions.find(c => c.id === this.filterForm.classId)
        const selectedGrade = this.gradeOptions.find(g => g.value === this.filterForm.grade)

        let content = 'AI 班级管理洞察报告\n'
        content += `班级：${selectedClass ? selectedClass.name : ''}\n`
        content += `年级：${selectedGrade ? selectedGrade.label : ''}\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.insightsResult

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI班级洞察报告_${selectedClass ? selectedClass.name : ''}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('洞察报告已导出')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-class-insights-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .filter-form {
    margin-bottom: 20px;
  }

  .overview-item {
    text-align: center;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 8px;

    .overview-label {
      font-size: 14px;
      color: #606266;
      margin-bottom: 8px;
    }

    .overview-value {
      font-size: 24px;
      font-weight: bold;
      color: #303133;

      &.score-excellent {
        color: #67c23a;
      }

      &.score-good {
        color: #409eff;
      }

      &.score-pass {
        color: #e6a23c;
      }

      &.score-fail {
        color: #f56c6c;
      }

      &.success {
        color: #67c23a;
      }

      &.danger {
        color: #f56c6c;
      }
    }
  }

  .insights-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
  }

  .action-buttons {
    text-align: right;
    margin-top: 20px;
  }

  .score-excellent {
    color: #67c23a;
    font-weight: bold;
  }

  .score-good {
    color: #409eff;
  }

  .score-pass {
    color: #e6a23c;
  }

  .score-fail {
    color: #f56c6c;
  }
</style>

