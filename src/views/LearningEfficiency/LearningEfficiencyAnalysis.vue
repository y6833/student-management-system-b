<template>
  <div class="learning-efficiency-analysis">
    <el-card class="filter-container">
      <div class="filter-item">
        <el-form :inline="true" :model="filterForm" class="demo-form-inline">
          <el-form-item label="学生">
            <el-select v-model="filterForm.studentId" placeholder="请选择学生" @change="handleStudentChange">
              <el-option
                v-for="item in studentOptions"
                :key="item.id"
                :label="item.name"
                :value="item.id"/>
            </el-select>
          </el-form-item>
          <el-form-item label="学科">
            <el-select v-model="filterForm.subjectId" placeholder="请选择学科" clearable>
              <el-option
                v-for="item in subjectOptions"
                :key="item.id"
                :label="item.name"
                :value="item.id"/>
            </el-select>
          </el-form-item>
          <el-form-item label="日期范围">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd"
              @change="handleDateRangeChange"/>
          </el-form-item>
          <el-form-item label="分析周期">
            <el-select v-model="filterForm.period" placeholder="请选择分析周期">
              <el-option label="每日" value="daily"/>
              <el-option label="每周" value="weekly"/>
              <el-option label="每月" value="monthly"/>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleAnalyze">分析</el-button>
            <el-button type="success" @click="handleGenerateSuggestions">生成建议</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-row :gutter="20" class="dashboard-container">
      <el-col :span="24">
        <el-card class="chart-card">
          <div slot="header" class="clearfix">
            <span>学习效率趋势</span>
          </div>
          <div id="efficiencyTrendChart" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="dashboard-container">
      <el-col :span="12">
        <el-card class="statistics-card">
          <div slot="header" class="clearfix">
            <span>学习效率统计</span>
          </div>
          <div v-if="statisticsData" class="statistics-content">
            <div class="statistic-item">
              <div class="statistic-label">平均效率得分</div>
              <div class="statistic-value">{{ statisticsData.averageEfficiencyScore || 0 }}</div>
              <el-progress :percentage="statisticsData.averageEfficiencyScore || 0" :color="getEfficiencyColor(statisticsData.averageEfficiencyScore)"/>
            </div>
            <div class="statistic-item">
              <div class="statistic-label">平均专注度</div>
              <div class="statistic-value">{{ statisticsData.averageFocusLevel || 0 }}</div>
              <el-progress :percentage="statisticsData.averageFocusLevel || 0" :color="getEfficiencyColor(statisticsData.averageFocusLevel)"/>
            </div>
            <div class="statistic-item">
              <div class="statistic-label">总学习时长</div>
              <div class="statistic-value">{{ statisticsData.totalStudyDuration || 0 }} 分钟</div>
            </div>
            <div class="statistic-item">
              <div class="statistic-label">总完成任务数</div>
              <div class="statistic-value">{{ statisticsData.totalTaskCompleted || 0 }}</div>
            </div>
            <div class="statistic-item">
              <div class="statistic-label">平均每日学习时长</div>
              <div class="statistic-value">{{ statisticsData.averageDailyStudyDuration || 0 }} 分钟</div>
            </div>
            <div class="statistic-item">
              <div class="statistic-label">学习天数</div>
              <div class="statistic-value">{{ statisticsData.studyDays || 0 }} 天</div>
            </div>
            <div class="statistic-item">
              <div class="statistic-label">平均每天完成任务数</div>
              <div class="statistic-value">{{ statisticsData.averageTasksPerDay || 0 }}</div>
            </div>
          </div>
          <div v-else class="empty-data">暂无统计数据</div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="analysis-card">
          <div slot="header" class="clearfix">
            <span>学习效率分析</span>
          </div>
          <div v-if="analysisData" class="analysis-content">
            <div class="analysis-item">
              <div class="analysis-label">分析周期</div>
              <div class="analysis-value">{{ getPeriodLabel(analysisData.period) }}</div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">分析日期</div>
              <div class="analysis-value">{{ formatDate(analysisData.startDate) }} 至 {{ formatDate(analysisData.endDate) }}</div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">效率趋势</div>
              <div class="analysis-value">
                <el-tag :type="getTrendTagType(analysisData.efficiencyTrend)">{{ getTrendLabel(analysisData.efficiencyTrend) }}</el-tag>
              </div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">分析结论</div>
              <div class="analysis-value conclusion">{{ analysisData.conclusion }}</div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">改进建议</div>
              <div class="analysis-value suggestions">{{ analysisData.suggestions }}</div>
            </div>
          </div>
          <div v-else class="empty-data">暂无分析数据</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card v-if="suggestionsList.length > 0" class="suggestions-card">
      <div slot="header" class="clearfix">
        <span>学习效率改进建议</span>
      </div>
      <div class="suggestions-list">
        <el-collapse accordion>
          <el-collapse-item v-for="(item, index) in suggestionsList"
                            :key="index"
                            :title="item.title"
                            :name="index">
            <div class="suggestion-content">
              <div class="suggestion-type">
                <el-tag size="small">{{ getSuggestionTypeLabel(item.type) }}</el-tag>
                <el-tag size="small" type="warning" class="priority-tag">优先级: {{ item.priority }}</el-tag>
              </div>
              <div class="suggestion-text">{{ item.content }}</div>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </el-card>

    <el-card class="efficiency-records-card">
      <div slot="header" class="clearfix">
        <span>学习效率记录</span>
        <el-button style="float: right; padding: 3px 0" type="text" @click="handleAddRecord">添加记录</el-button>
      </div>
      <el-table :data="efficiencyRecords" border style="width: 100%">
        <el-table-column prop="date" label="日期" width="120">
          <template slot-scope="scope">
            {{ formatDate(scope.row.date) }}
          </template>
        </el-table-column>
        <el-table-column prop="studyDuration" label="学习时长(分钟)" width="120"/>
        <el-table-column prop="taskCompleted" label="完成任务数" width="120"/>
        <el-table-column prop="efficiencyScore" label="效率得分" width="120">
          <template slot-scope="scope">
            <el-progress :percentage="scope.row.efficiencyScore" :color="getEfficiencyColor(scope.row.efficiencyScore)"/>
          </template>
        </el-table-column>
        <el-table-column prop="focusLevel" label="专注度" width="120">
          <template slot-scope="scope">
            <el-progress :percentage="scope.row.focusLevel" :color="getEfficiencyColor(scope.row.focusLevel)"/>
          </template>
        </el-table-column>
        <el-table-column prop="interruptionCount" label="中断次数" width="120"/>
        <el-table-column prop="notes" label="备注"/>
        <el-table-column label="操作" width="150">
          <template slot-scope="scope">
            <el-button size="mini" @click="handleEdit(scope.row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑记录对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="50%">
      <el-form :model="recordForm"
               :rules="recordRules"
               ref="recordForm"
               label-width="100px">
        <el-form-item label="学生" prop="studentId">
          <el-select v-model="recordForm.studentId" placeholder="请选择学生" :disabled="isEdit">
            <el-option
              v-for="item in studentOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"/>
          </el-select>
        </el-form-item>
        <el-form-item label="学科" prop="subjectId">
          <el-select v-model="recordForm.subjectId" placeholder="请选择学科" clearable>
            <el-option
              v-for="item in subjectOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"/>
          </el-select>
        </el-form-item>
        <el-form-item label="日期" prop="date">
          <el-date-picker
            v-model="recordForm.date"
            type="date"
            placeholder="选择日期"
            value-format="yyyy-MM-dd"
            :disabled="isEdit"/>
        </el-form-item>
        <el-form-item label="学习时长" prop="studyDuration">
          <el-input-number v-model="recordForm.studyDuration"
                           :min="0"
                           :max="1440"
                           label="学习时长(分钟)"/>
        </el-form-item>
        <el-form-item label="完成任务数" prop="taskCompleted">
          <el-input-number v-model="recordForm.taskCompleted"
                           :min="0"
                           :max="100"
                           label="完成任务数"/>
        </el-form-item>
        <el-form-item label="专注度" prop="focusLevel">
          <el-slider v-model="recordForm.focusLevel"
                     :min="0"
                     :max="100"
                     :step="1"
                     show-input/>
        </el-form-item>
        <el-form-item label="中断次数" prop="interruptionCount">
          <el-input-number v-model="recordForm.interruptionCount"
                           :min="0"
                           :max="100"
                           label="中断次数"/>
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input type="textarea" v-model="recordForm.notes" :rows="3"/>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitRecord">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
  import * as echarts from 'echarts'
  import { getStudentList } from '@/api/student'
  import { getSubjectList } from '@/api/course'
  import logger from '@/utils/logger'
  import {
    recordLearningEfficiency,
    updateLearningEfficiency,
    getLearningEfficiencyByDateRange,
    analyzeLearningEfficiency,
    getLatestLearningEfficiencyAnalysis,
    getLearningEfficiencyTrend,
    getLearningEfficiencyStatistics,
    generateEfficiencyImprovementSuggestions
  } from '@/api/learningEfficiency'

  export default {
    name: 'LearningEfficiencyAnalysis',
    data() {
      return {
        filterForm: {
          studentId: '',
          subjectId: '',
          startDate: '',
          endDate: '',
          period: 'weekly'
        },
        dateRange: [],
        studentOptions: [],
        subjectOptions: [],
        efficiencyRecords: [],
        statisticsData: null,
        analysisData: null,
        suggestionsList: [],
        trendChartInstance: null,
        dialogVisible: false,
        dialogTitle: '添加学习效率记录',
        isEdit: false,
        recordForm: {
          id: '',
          studentId: '',
          subjectId: '',
          date: '',
          studyDuration: 0,
          taskCompleted: 0,
          focusLevel: 70,
          interruptionCount: 0,
          notes: ''
        },
        recordRules: {
          studentId: [{ required: true, message: '请选择学生', trigger: 'change' }],
          date: [{ required: true, message: '请选择日期', trigger: 'change' }],
          studyDuration: [{ required: true, message: '请输入学习时长', trigger: 'blur' }],
          taskCompleted: [{ required: true, message: '请输入完成任务数', trigger: 'blur' }],
          focusLevel: [{ required: true, message: '请设置专注度', trigger: 'change' }]
        }
      }
    },
    mounted() {
      this.fetchStudentList()
      this.fetchSubjectList()
      this.initTrendChart()
      window.addEventListener('resize', this.resizeCharts)
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.resizeCharts)
      if (this.trendChartInstance) {
        this.trendChartInstance.dispose()
      }
    },
    methods: {
      // 初始化趋势图表
      initTrendChart() {
        this.trendChartInstance = echarts.init(document.getElementById('efficiencyTrendChart'))
        this.trendChartInstance.setOption({
          title: {
            text: '学习效率趋势'
          },
          tooltip: {
            trigger: 'axis'
          },
          legend: {
            data: ['效率得分', '专注度', '学习时长(分钟)', '完成任务数']
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: []
          },
          yAxis: [
            {
              type: 'value',
              name: '得分/专注度',
              min: 0,
              max: 100
            },
            {
              type: 'value',
              name: '时长/任务数',
              min: 0
            }
          ],
          series: [
            {
              name: '效率得分',
              type: 'line',
              data: []
            },
            {
              name: '专注度',
              type: 'line',
              data: []
            },
            {
              name: '学习时长(分钟)',
              type: 'line',
              yAxisIndex: 1,
              data: []
            },
            {
              name: '完成任务数',
              type: 'line',
              yAxisIndex: 1,
              data: []
            }
          ]
        })
      },
      // 调整图表大小
      resizeCharts() {
        if (this.trendChartInstance) {
          this.trendChartInstance.resize()
        }
      },
      // 获取学生列表
      async fetchStudentList() {
        try {
          const response = await getStudentList()
          const data = response.data || []
          this.studentOptions = data.map(student => ({
            id: student.id,
            name: student.name
          }))
          if (this.studentOptions.length > 0) {
            this.filterForm.studentId = this.studentOptions[0].id
            this.recordForm.studentId = this.studentOptions[0].id
          }
        } catch (error) {
          logger.error('获取学生列表失败', error)
          this.$message.error('获取学生列表失败')
        }
      },
      // 获取学科列表
      async fetchSubjectList() {
        try {
          const response = await getSubjectList()
          this.subjectOptions = response.data.map(subject => ({
            id: subject.id || subject,
            name: subject
          }))
        } catch (error) {
          logger.error('获取学科列表失败', error)
          this.$message.error('获取学科列表失败')
        }
      },
      // 处理学生变更
      handleStudentChange() {
        if (this.filterForm.studentId && this.dateRange && this.dateRange.length === 2) {
          this.fetchEfficiencyRecords()
          this.fetchEfficiencyStatistics()
          this.fetchEfficiencyTrend()
          this.fetchLatestAnalysis()
        }
      },
      // 处理日期范围变更
      handleDateRangeChange() {
        if (this.dateRange && this.dateRange.length === 2) {
          this.filterForm.startDate = this.dateRange[0]
          this.filterForm.endDate = this.dateRange[1]

          if (this.filterForm.studentId) {
            this.fetchEfficiencyRecords()
            this.fetchEfficiencyStatistics()
            this.fetchEfficiencyTrend()
          }
        }
      },
      // 获取学习效率记录
      async fetchEfficiencyRecords() {
        try {
          const response = await getLearningEfficiencyByDateRange(
            this.filterForm.studentId,
            this.filterForm.subjectId,
            this.filterForm.startDate,
            this.filterForm.endDate
          )
          this.efficiencyRecords = response.data
        } catch (error) {
          logger.error('获取学习效率记录失败', error)
          this.$message.error('获取学习效率记录失败')
        }
      },
      // 获取学习效率统计数据
      async fetchEfficiencyStatistics() {
        try {
          const response = await getLearningEfficiencyStatistics(
            this.filterForm.studentId,
            this.filterForm.subjectId,
            this.filterForm.startDate,
            this.filterForm.endDate
          )
          this.statisticsData = response.data
        } catch (error) {
          logger.error('获取学习效率统计数据失败', error)
          this.$message.error('获取学习效率统计数据失败')
        }
      },
      // 获取学习效率趋势数据
      async fetchEfficiencyTrend() {
        try {
          const response = await getLearningEfficiencyTrend(
            this.filterForm.studentId,
            this.filterForm.subjectId,
            this.filterForm.startDate,
            this.filterForm.endDate
          )

          const trendData = response.data

          // 更新趋势图表
          this.trendChartInstance.setOption({
            xAxis: {
              data: trendData.dates || []
            },
            series: [
              {
                name: '效率得分',
                data: trendData.efficiencyScores || []
              },
              {
                name: '专注度',
                data: trendData.focusLevels || []
              },
              {
                name: '学习时长(分钟)',
                data: trendData.studyDurations || []
              },
              {
                name: '完成任务数',
                data: trendData.taskCompleted || []
              }
            ]
          })
        } catch (error) {
          logger.error('获取学习效率趋势数据失败', error)
          this.$message.error('获取学习效率趋势数据失败')
        }
      },
      // 获取最新分析记录
      async fetchLatestAnalysis() {
        try {
          const response = await getLatestLearningEfficiencyAnalysis(
            this.filterForm.studentId,
            this.filterForm.subjectId,
            this.filterForm.period
          )
          this.analysisData = response.data
        } catch (error) {
          logger.error('获取最新分析记录失败', error)
          this.$message.error('获取最新分析记录失败')
        }
      },
      // 分析学习效率
      async handleAnalyze() {
        if (!this.filterForm.studentId) {
          this.$message.warning('请选择学生')
          return
        }

        if (!this.dateRange || this.dateRange.length !== 2) {
          this.$message.warning('请选择日期范围')
          return
        }

        try {
          const response = await analyzeLearningEfficiency(
            this.filterForm.studentId,
            this.filterForm.subjectId,
            this.filterForm.startDate,
            this.filterForm.endDate,
            this.filterForm.period
          )

          this.analysisData = response.data
          this.$message.success('分析学习效率成功')

          // 刷新数据
          this.fetchEfficiencyRecords()
          this.fetchEfficiencyStatistics()
          this.fetchEfficiencyTrend()
        } catch (error) {
          logger.error('分析学习效率失败', error)
          this.$message.error('分析学习效率失败')
        }
      },
      // 生成学习效率改进建议
      async handleGenerateSuggestions() {
        if (!this.filterForm.studentId) {
          this.$message.warning('请选择学生')
          return
        }

        try {
          const response = await generateEfficiencyImprovementSuggestions(
            this.filterForm.studentId,
            this.filterForm.subjectId
          )

          this.suggestionsList = response.data
          this.$message.success('生成学习效率改进建议成功')
        } catch (error) {
          logger.error('生成学习效率改进建议失败', error)
          this.$message.error('生成学习效率改进建议失败')
        }
      },
      // 添加学习效率记录
      handleAddRecord() {
        this.dialogTitle = '添加学习效率记录'
        this.isEdit = false
        this.recordForm = {
          id: '',
          studentId: this.filterForm.studentId,
          subjectId: this.filterForm.subjectId,
          date: new Date().toISOString().split('T')[0],
          studyDuration: 0,
          taskCompleted: 0,
          focusLevel: 70,
          interruptionCount: 0,
          notes: ''
        }
        this.dialogVisible = true
      },
      // 编辑学习效率记录
      handleEdit(row) {
        this.dialogTitle = '编辑学习效率记录'
        this.isEdit = true
        this.recordForm = { ...row }
        this.dialogVisible = true
      },
      // 提交学习效率记录
      submitRecord() {
        this.$refs.recordForm.validate(async valid => {
          if (valid) {
            try {
              let response
              if (this.isEdit) {
                response = await updateLearningEfficiency(this.recordForm)
              } else {
                response = await recordLearningEfficiency(this.recordForm)
              }

              if (response.code === 200) {
                this.$message.success(this.isEdit ? '更新学习效率记录成功' : '添加学习效率记录成功')
                this.dialogVisible = false
                this.fetchEfficiencyRecords()
                this.fetchEfficiencyStatistics()
                this.fetchEfficiencyTrend()
              } else {
                this.$message.error(response.message || (this.isEdit ? '更新学习效率记录失败' : '添加学习效率记录失败'))
              }
            } catch (error) {
              logger.error(this.isEdit ? '更新学习效率记录失败' : '添加学习效率记录失败', error)
              this.$message.error(this.isEdit ? '更新学习效率记录失败' : '添加学习效率记录失败')
            }
          }
        })
      },
      // 格式化日期
      formatDate(date) {
        if (!date) return ''
        if (typeof date === 'string') return date

        const d = new Date(date)
        const year = d.getFullYear()
        const month = String(d.getMonth() + 1).padStart(2, '0')
        const day = String(d.getDate()).padStart(2, '0')

        return `${year}-${month}-${day}`
      },
      // 获取效率颜色
      getEfficiencyColor(value) {
        if (!value) return '#909399'
        if (value < 60) return '#F56C6C'
        if (value < 80) return '#E6A23C'
        return '#67C23A'
      },
      // 获取周期标签
      getPeriodLabel(period) {
        const periodMap = {
          daily: '每日',
          weekly: '每周',
          monthly: '每月'
        }
        return periodMap[period] || period
      },
      // 获取趋势标签
      getTrendLabel(trend) {
        const trendMap = {
          improving: '上升',
          stable: '稳定',
          declining: '下降'
        }
        return trendMap[trend] || trend
      },
      // 获取趋势标签类型
      getTrendTagType(trend) {
        const typeMap = {
          improving: 'success',
          stable: 'info',
          declining: 'danger'
        }
        return typeMap[trend] || ''
      },
      // 获取建议类型标签
      getSuggestionTypeLabel(type) {
        const typeMap = {
          studyDuration: '学习时长',
          focusLevel: '专注度',
          interruption: '中断情况',
          efficiencyScore: '效率得分'
        }
        return typeMap[type] || type
      }
    }
  }
</script>

<style scoped>
.learning-efficiency-analysis {
  padding: 20px;
}

.filter-container {
  margin-bottom: 20px;
}

.dashboard-container {
  margin-bottom: 20px;
}

.chart-card {
  margin-bottom: 20px;
}

.chart {
  height: 400px;
}

.statistics-card, .analysis-card {
  height: 500px;
  overflow-y: auto;
}

.statistic-item, .analysis-item {
  margin-bottom: 15px;
}

.statistic-label, .analysis-label {
  font-weight: bold;
  margin-bottom: 5px;
}

.statistic-value, .analysis-value {
  font-size: 16px;
}

.conclusion, .suggestions {
  white-space: pre-line;
  line-height: 1.5;
}

.suggestions-card {
  margin-bottom: 20px;
}

.suggestion-content {
  padding: 10px;
}

.suggestion-type {
  margin-bottom: 10px;
}

.priority-tag {
  margin-left: 10px;
}

.suggestion-text {
  white-space: pre-line;
  line-height: 1.5;
}

.empty-data {
  text-align: center;
  color: #909399;
  padding: 30px 0;
}
</style>
