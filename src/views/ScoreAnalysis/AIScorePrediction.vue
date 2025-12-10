<template>
  <div class="ai-score-prediction-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 成绩预测与预警</span>
      </div>

      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="学生">
          <el-select v-model="filterForm.studentId"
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
        <el-form-item label="学科">
          <el-select v-model="filterForm.subjectId" placeholder="请选择学科" clearable>
            <el-option
              v-for="item in subjectOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleAnalyze" :loading="analyzing">
            <i class="el-icon-magic-stick"></i> 生成预测分析
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 历史成绩趋势图 -->
      <el-card v-if="historicalScores.length > 0" style="margin-bottom: 20px;">
        <div slot="header">
          <span>历史成绩趋势</span>
        </div>
        <div id="scoreTrendChart" class="chart-container"></div>
      </el-card>

      <!-- 预测分析结果 -->
      <el-card v-if="predictionResult" style="margin-bottom: 20px;">
        <div slot="header">
          <span>AI 预测分析报告</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="analyzing"
          >
            <i class="el-icon-refresh"></i> 重新分析
          </el-button>
        </div>
        <div class="prediction-content" v-html="formatPrediction(predictionResult)"></div>
      </el-card>

      <!-- 预警信息 -->
      <el-card v-if="warningInfo" :class="warningInfo.level">
        <div slot="header">
          <span>
            <i :class="getWarningIcon(warningInfo.level)"></i>
            {{ warningInfo.title }}
          </span>
        </div>
        <div class="warning-content">
          <p>{{ warningInfo.message }}</p>
          <el-alert
            :title="warningInfo.suggestions"
            :type="warningInfo.level"
            :closable="false"
            show-icon
          />
        </div>
      </el-card>

      <!-- 操作按钮 -->
      <div class="action-buttons" style="margin-top: 20px;">
        <el-button
          type="info"
          @click="handleExport"
          :disabled="!predictionResult"
        >
          <i class="el-icon-download"></i> 导出分析报告
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getStudentList } from '@/api/student'
  import { getSubjectList } from '@/api/course'
  import { getStuScoreList } from '@/api/scores'
  import * as echarts from 'echarts'
  import logger from '@/utils/logger'

  export default {
    name: 'AIScorePrediction',
    data() {
      return {
        analyzing: false,
        filterForm: {
          studentId: '',
          subjectId: ''
        },
        studentOptions: [],
        subjectOptions: [],
        currentStudent: null,
        historicalScores: [],
        predictionResult: '',
        warningInfo: null,
        trendChartInstance: null
      }
    },
    created() {
      this.loadStudents()
      this.loadSubjects()
    },
    mounted() {
      this.initTrendChart()
    },
    beforeDestroy() {
      if (this.trendChartInstance) {
        this.trendChartInstance.dispose()
      }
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
          this.currentStudent = student
          await this.loadHistoricalScores(studentId)
        }
      },

      // 加载历史成绩
      async loadHistoricalScores(studentId) {
        try {
          const res = await getStuScoreList({ studentId })
          if (res.code === 200 && res.data) {
            // 处理历史成绩数据
            this.historicalScores = res.data.map(item => ({
              examName: item.examName || '未知考试',
              score: item.score || 0,
              subject: item.subject || '',
              date: item.date || ''
            }))

            // 更新趋势图
            this.updateTrendChart()
          }
        } catch (error) {
          logger.error('加载历史成绩失败', error)
        }
      },

      // 初始化趋势图
      initTrendChart() {
        const chartDom = document.getElementById('scoreTrendChart')
        if (!chartDom) return

        this.trendChartInstance = echarts.init(chartDom)
      },

      // 更新趋势图
      updateTrendChart() {
        if (!this.trendChartInstance) return

        const scores = this.historicalScores
          .filter(item => !this.filterForm.subjectId || item.subject === this.filterForm.subjectId)
          .slice(-10) // 取最近10次

        const option = {
          title: {
            text: '历史成绩趋势',
            left: 'center'
          },
          tooltip: {
            trigger: 'axis'
          },
          xAxis: {
            type: 'category',
            data: scores.map(item => item.examName || item.date)
          },
          yAxis: {
            type: 'value',
            min: 0,
            max: 100,
            name: '分数'
          },
          series: [{
            data: scores.map(item => item.score),
            type: 'line',
            smooth: true,
            areaStyle: {},
            itemStyle: {
              color: '#409eff'
            }
          }]
        }

        this.trendChartInstance.setOption(option)

        // 响应式
        window.addEventListener('resize', () => {
          if (this.trendChartInstance) {
            this.trendChartInstance.resize()
          }
        })
      },

      // 生成预测分析
      async handleAnalyze() {
        if (!this.filterForm.studentId) {
          this.$message.warning('请选择学生')
          return
        }

        this.analyzing = true
        try {
          // 分析历史成绩趋势
          const scores = this.historicalScores
            .filter(item => !this.filterForm.subjectId || item.subject === this.filterForm.subjectId)
          const recentScores = scores.slice(-5)

          // 计算趋势
          let trend = '稳定'
          if (recentScores.length >= 2) {
            const first = recentScores[0].score
            const last = recentScores[recentScores.length - 1].score
            const diff = last - first
            if (diff > 5) trend = '上升'
            else if (diff < -5) trend = '下降'
          }

          // 识别薄弱和优势科目
          const subjectScores = {}
          scores.forEach(item => {
            if (item.subject && item.score) {
              if (!subjectScores[item.subject]) {
                subjectScores[item.subject] = []
              }
              subjectScores[item.subject].push(item.score)
            }
          })

          const weakSubjects = []
          const strongSubjects = []
          Object.keys(subjectScores).forEach(subject => {
            const avg = subjectScores[subject].reduce((a, b) => a + b, 0) / subjectScores[subject].length
            if (avg < 60) weakSubjects.push(subject)
            else if (avg >= 85) strongSubjects.push(subject)
          })

          // 计算当前平均分
          const currentAverage = recentScores.length > 0
            ? (recentScores.reduce((sum, item) => sum + (item.score || 0), 0) / recentScores.length).toFixed(1)
            : null

          // 生成预测
          const predictionParams = {
            studentName: this.currentStudent?.name || '',
            historicalScores: recentScores.map((item, index) =>
              `第${index + 1}次：${item.score}分（${item.examName || item.subject || ''}）`
            ),
            recentTrend: trend,
            weakSubjects,
            strongSubjects,
            currentAverage
          }

          const result = await aiUtils.generateScorePrediction(predictionParams)
          this.predictionResult = result

          // 生成预警信息
          this.generateWarningInfo(scores, weakSubjects, trend)

          this.$message.success('预测分析完成！')
        } catch (error) {
          logger.error('生成预测分析失败', error)
          this.$message.error('生成预测分析失败：' + (error.message || '未知错误'))
        } finally {
          this.analyzing = false
        }
      },

      // 生成预警信息
      generateWarningInfo(scores, weakSubjects, trend) {
        if (scores.length === 0) {
          this.warningInfo = null
          return
        }

        const recentScores = scores.slice(-3)
        const avgScore = recentScores.reduce((sum, item) => sum + (item.score || 0), 0) / recentScores.length

        if (avgScore < 60 || trend === '下降') {
          this.warningInfo = {
            level: 'error',
            title: '高风险预警',
            message: '检测到成绩下降或低于及格线，需要重点关注',
            suggestions: `建议：1. 重点关注${weakSubjects.length > 0 ? weakSubjects.join('、') : '薄弱科目'}；2. 加强基础知识点复习；3. 寻求教师或同学帮助`
          }
        } else if (avgScore < 75 || weakSubjects.length > 0) {
          this.warningInfo = {
            level: 'warning',
            title: '中等风险提示',
            message: '成绩存在下降风险，建议加强学习',
            suggestions: `建议：1. 加强${weakSubjects.length > 0 ? weakSubjects.join('、') : '薄弱环节'}的学习；2. 制定详细的学习计划；3. 定期检查学习进度`
          }
        } else {
          this.warningInfo = {
            level: 'success',
            title: '成绩稳定',
            message: '当前成绩表现良好，继续保持',
            suggestions: '建议：1. 保持当前学习状态；2. 可以挑战更高难度的内容；3. 帮助其他同学共同进步'
          }
        }
      },

      // 重新生成
      async handleRegenerate() {
        await this.handleAnalyze()
      },

      // 格式化预测结果
      formatPrediction(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      // 获取预警图标
      getWarningIcon(level) {
        const icons = {
          error: 'el-icon-warning',
          warning: 'el-icon-info',
          success: 'el-icon-success'
        }
        return icons[level] || 'el-icon-info'
      },

      // 重置筛选
      resetFilter() {
        this.filterForm = {
          studentId: '',
          subjectId: ''
        }
        this.currentStudent = null
        this.historicalScores = []
        this.predictionResult = ''
        this.warningInfo = null
      },

      // 导出分析报告
      handleExport() {
        if (!this.predictionResult) return

        let content = 'AI 成绩预测与预警分析报告\n'
        content += `学生：${this.currentStudent?.name || ''}\n`
        const subject = this.subjectOptions.find(s => s.id === this.filterForm.subjectId)
        content += `学科：${subject ? subject.name : '全科'}\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.predictionResult

        if (this.warningInfo) {
          content += `\n\n${'='.repeat(50)}\n\n`
          content += '预警信息：\n'
          content += `${this.warningInfo.title}\n`
          content += `${this.warningInfo.message}\n`
          content += `${this.warningInfo.suggestions}\n`
        }

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI成绩预测报告_${this.currentStudent?.name || ''}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('分析报告已导出')
      }
    },
    watch: {
      'filterForm.subjectId'() {
        this.updateTrendChart()
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-score-prediction-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .filter-form {
    margin-bottom: 20px;
  }

  .chart-container {
    height: 400px;
    width: 100%;
  }

  .prediction-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
  }

  .warning-content {
    padding: 10px;
  }

  .el-card.error {
    border-left: 4px solid #f56c6c;
  }

  .el-card.warning {
    border-left: 4px solid #e6a23c;
  }

  .el-card.success {
    border-left: 4px solid #67c23a;
  }

  .action-buttons {
    text-align: right;
  }
</style>

