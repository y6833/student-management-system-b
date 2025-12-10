<template>
  <div class="score-distribution-container">
    <div class="filter-container">
      <el-form :inline="true" :model="filterForm" class="demo-form-inline">
        <el-form-item label="考试">
          <el-select v-model="filterForm.examId" placeholder="请选择考试" @change="handleExamChange">
            <el-option
              v-for="item in examOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"/>
          </el-select>
        </el-form-item>
        <el-form-item label="学科">
          <el-select v-model="filterForm.subjectId" placeholder="请选择学科">
            <el-option
              v-for="item in subjectOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"/>
          </el-select>
        </el-form-item>
        <el-form-item label="班级">
          <el-select v-model="filterForm.classId" placeholder="请选择班级" clearable>
            <el-option
              v-for="item in classOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"/>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card class="chart-card">
      <div slot="header" class="clearfix">
        <span>成绩分布图</span>
        <el-button style="float: right; padding: 3px 0" type="text" @click="exportChart">导出图表</el-button>
      </div>
      <div class="chart-container" ref="chartContainer">
        <div id="scoreDistributionChart" class="chart"></div>
      </div>
    </el-card>

    <el-card class="statistics-card">
      <div slot="header" class="clearfix">
        <span>统计数据</span>
      </div>
      <el-table :data="statisticsData" border style="width: 100%">
        <el-table-column prop="range" label="分数段" width="180"/>
        <el-table-column prop="count" label="人数"/>
        <el-table-column prop="percentage" label="百分比">
          <template slot-scope="scope">
            {{ scope.row.percentage }}%
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="difficulty-card" v-if="difficultyData">
      <div slot="header" class="clearfix">
        <span>考试难度分析</span>
      </div>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="难度系数">{{ difficultyData.difficultyCoefficient }}</el-descriptions-item>
        <el-descriptions-item label="平均分">{{ difficultyData.averageScore }}</el-descriptions-item>
        <el-descriptions-item label="最高分">{{ difficultyData.highestScore }}</el-descriptions-item>
        <el-descriptions-item label="最低分">{{ difficultyData.lowestScore }}</el-descriptions-item>
        <el-descriptions-item label="及格率">{{ difficultyData.passRate }}%</el-descriptions-item>
        <el-descriptions-item label="优秀率">{{ difficultyData.excellentRate }}%</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script>
  import * as echarts from 'echarts'
  import { getScoreDistributionChart, getExamDifficulty } from '@/api/scoreAnalysis'
  import { getExamList } from '@/api/examination'
  import { getCourseList } from '@/api/course'
  import { getClassList } from '@/api/class'
  import logger from '@/utils/logger'

  export default {
    name: 'ScoreDistribution',
    data() {
      return {
        filterForm: {
          examId: '',
          subjectId: '',
          classId: ''
        },
        examOptions: [],
        subjectOptions: [],
        classOptions: [],
        chartInstance: null,
        chartData: null,
        statisticsData: [],
        difficultyData: null
      }
    },
    created() {
      this.fetchExamList()
      this.fetchSubjectList()
      this.fetchClassList()
    },
    mounted() {
      this.initChart()
      window.addEventListener('resize', this.resizeChart)
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.resizeChart)
      if (this.chartInstance) {
        this.chartInstance.dispose()
      }
    },
    methods: {
      async fetchExamList() {
        try {
          const response = await getExamList()
          this.examOptions = response.data
          if (this.examOptions.length > 0) {
            this.filterForm.examId = this.examOptions[0].id
          }
        } catch (error) {
          logger.error('获取考试列表失败', error)
          this.$message.error('获取考试列表失败')
        }
      },
      async fetchSubjectList() {
        try {
          const response = await getCourseList()
          this.subjectOptions = response.data
          if (this.subjectOptions.length > 0) {
            this.filterForm.subjectId = this.subjectOptions[0].id
          }
        } catch (error) {
          logger.error('获取学科列表失败', error)
          this.$message.error('获取学科列表失败')
        }
      },
      async fetchClassList() {
        try {
          const response = await getClassList()
          this.classOptions = response.data
        } catch (error) {
          logger.error('获取班级列表失败', error)
          this.$message.error('获取班级列表失败')
        }
      },
      handleExamChange() {
      // 考试变更时可以执行一些操作
      },
      async handleQuery() {
        if (!this.filterForm.examId || !this.filterForm.subjectId) {
          this.$message.warning('请选择考试和学科')
          return
        }

        this.fetchScoreDistribution()
        this.fetchExamDifficulty()
      },
      resetForm() {
        this.filterForm = {
          examId: this.examOptions.length > 0 ? this.examOptions[0].id : '',
          subjectId: this.subjectOptions.length > 0 ? this.subjectOptions[0].id : '',
          classId: ''
        }
        this.handleQuery()
      },
      initChart() {
        this.chartInstance = echarts.init(document.getElementById('scoreDistributionChart'))
        this.chartInstance.setOption({
          title: {
            text: '成绩分布图'
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'shadow'
            }
          },
          legend: {
            data: ['人数', '百分比']
          },
          xAxis: {
            type: 'category',
            data: []
          },
          yAxis: [
            {
              type: 'value',
              name: '人数',
              position: 'left'
            },
            {
              type: 'value',
              name: '百分比(%)',
              position: 'right',
              axisLabel: {
                formatter: '{value}%'
              }
            }
          ],
          series: [
            {
              name: '人数',
              type: 'bar',
              data: []
            },
            {
              name: '百分比',
              type: 'line',
              yAxisIndex: 1,
              data: []
            }
          ]
        })
      },
      resizeChart() {
        if (this.chartInstance) {
          this.chartInstance.resize()
        }
      },
      async fetchScoreDistribution() {
        try {
          const { examId, subjectId, classId } = this.filterForm
          const response = await getScoreDistributionChart(examId, subjectId, classId)
          this.chartData = response.data

          // 更新图表数据
          this.updateChart()

          // 更新统计数据
          this.updateStatistics()
        } catch (error) {
          logger.error('获取成绩分布数据失败', error)
          this.$message.error('获取成绩分布数据失败')
        }
      },
      async fetchExamDifficulty() {
        try {
          const { examId, subjectId } = this.filterForm
          const response = await getExamDifficulty(examId, subjectId)
          this.difficultyData = response.data
        } catch (error) {
          logger.error('获取考试难度系数失败', error)
          this.$message.error('获取考试难度系数失败')
        }
      },
      updateChart() {
        if (!this.chartData || !this.chartInstance) return

        const { xAxis, yAxis, percentage } = this.chartData

        this.chartInstance.setOption({
          xAxis: {
            data: xAxis
          },
          series: [
            {
              name: '人数',
              data: yAxis
            },
            {
              name: '百分比',
              data: percentage
            }
          ]
        })
      },
      updateStatistics() {
        if (!this.chartData) return

        const { xAxis, yAxis, percentage } = this.chartData

        this.statisticsData = xAxis.map((range, index) => ({
          range,
          count: yAxis[index],
          percentage: percentage[index]
        }))
      },
      exportChart() {
        if (!this.chartInstance) return

        const dataURL = this.chartInstance.getDataURL({
          type: 'png',
          pixelRatio: 2,
          backgroundColor: '#fff'
        })

        const link = document.createElement('a')
        link.download = `成绩分布图_${new Date().getTime()}.png`
        link.href = dataURL
        link.click()
      }
    }
  }
</script>

<style scoped>
.score-distribution-container {
  padding: 20px;
}

.filter-container {
  margin-bottom: 20px;
}

.chart-card, .statistics-card, .difficulty-card {
  margin-bottom: 20px;
}

.chart-container {
  height: 400px;
}

.chart {
  width: 100%;
  height: 100%;
}
</style>
