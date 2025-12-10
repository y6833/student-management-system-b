<template>
  <div class="weak-points-analysis-container">
    <div class="filter-container">
      <el-form :inline="true" :model="filterForm" class="demo-form-inline">
        <el-form-item label="学生">
          <el-select v-model="filterForm.studentId" placeholder="请选择学生" filterable>
            <el-option
              v-for="item in studentOptions"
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
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="weak-points-card">
          <div slot="header" class="clearfix">
            <span>薄弱环节分析</span>
            <el-button style="float: right; padding: 3px 0" type="text" @click="generateSuggestions">生成学习建议</el-button>
          </div>
          <el-table :data="weakPointsData" border style="width: 100%">
            <el-table-column prop="knowledgeName" label="知识点" width="180"/>
            <el-table-column prop="masteryLevel" label="掌握度">
              <template slot-scope="scope">
                <el-progress :percentage="scope.row.masteryLevel" :color="getMasteryLevelColor(scope.row.masteryLevel)"/>
              </template>
            </el-table-column>
            <el-table-column prop="weakReason" label="薄弱原因"/>
            <el-table-column prop="priority" label="优先级">
              <template slot-scope="scope">
                <el-tag :type="getPriorityTagType(scope.row.priority)">
                  {{ getPriorityLabel(scope.row.priority) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="ability-assessment-card">
          <div slot="header" class="clearfix">
            <span>能力评估</span>
          </div>
          <div id="abilityRadarChart" class="chart"></div>
          <div class="ability-evaluation" v-if="abilityData">
            <h4>能力评价</h4>
            <p>{{ abilityData.evaluation }}</p>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="learning-status-card" v-if="learningStatusData">
      <div slot="header" class="clearfix">
        <span>学习状态诊断</span>
      </div>
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="status-item">
            <div class="status-label">平均掌握度</div>
            <el-progress type="dashboard" :percentage="learningStatusData.averageMasteryLevel" :color="getMasteryLevelColor(learningStatusData.averageMasteryLevel)"/>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="status-item">
            <div class="status-label">已掌握知识点</div>
            <div class="status-value">{{ learningStatusData.masteredKnowledgeCount }} / {{ learningStatusData.totalKnowledgeCount }}</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="status-item">
            <div class="status-label">薄弱环节数量</div>
            <div class="status-value">{{ learningStatusData.weakPointsCount }}</div>
          </div>
        </el-col>
      </el-row>
      <div class="status-evaluation">
        <h4>学习状态评价</h4>
        <p>{{ learningStatusData.statusEvaluation }}</p>
      </div>
    </el-card>

    <el-card class="recommended-exercises-card">
      <div slot="header" class="clearfix">
        <span>推荐练习</span>
      </div>
      <el-table :data="recommendedExercisesData" border style="width: 100%">
        <el-table-column prop="title" label="练习标题" width="250"/>
        <el-table-column prop="description" label="描述"/>
        <el-table-column prop="difficulty" label="难度" width="100">
          <template slot-scope="scope">
            <el-tag :type="getDifficultyTagType(scope.row.difficulty)">
              {{ scope.row.difficulty }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="questionCount" label="题目数量" width="100"/>
        <el-table-column prop="estimatedTime" label="预计时间" width="100">
          <template slot-scope="scope">
            {{ scope.row.estimatedTime }} 分钟
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="startExercise(scope.row)">开始练习</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
  import * as echarts from 'echarts'
  import { identifyWeakPoints, getStudentAbilityAssessment, getLearningStatusDiagnosis, getRecommendedExercises } from '@/api/learningDiagnosis'
  import { generateLearningSuggestions } from '@/api/learningSuggestion'
  import { getStudentList } from '@/api/student'
  import { getCourseList } from '@/api/course'
  import logger from '@/utils/logger'

  export default {
    name: 'WeakPointsAnalysis',
    data() {
      return {
        filterForm: {
          studentId: '',
          subjectId: ''
        },
        studentOptions: [],
        subjectOptions: [],
        weakPointsData: [],
        abilityData: null,
        learningStatusData: null,
        recommendedExercisesData: [],
        abilityChartInstance: null
      }
    },
    created() {
      this.fetchStudentList()
      this.fetchSubjectList()
    },
    mounted() {
      this.initAbilityChart()
      window.addEventListener('resize', this.resizeCharts)
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.resizeCharts)
      if (this.abilityChartInstance) {
        this.abilityChartInstance.dispose()
      }
    },
    methods: {
      async fetchStudentList() {
        try {
          const response = await getStudentList()
          this.studentOptions = response.data || []
          if (this.studentOptions.length > 0) {
            this.filterForm.studentId = this.studentOptions[0].id
          }
        } catch (error) {
          logger.error('获取学生列表失败', error)
          this.$message.error('获取学生列表失败')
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
      async handleQuery() {
        if (!this.filterForm.studentId || !this.filterForm.subjectId) {
          this.$message.warning('请选择学生和学科')
          return
        }

        this.fetchWeakPoints()
        this.fetchAbilityAssessment()
        this.fetchLearningStatus()
        this.fetchRecommendedExercises()
      },
      resetForm() {
        this.filterForm = {
          studentId: this.studentOptions.length > 0 ? this.studentOptions[0].id : '',
          subjectId: this.subjectOptions.length > 0 ? this.subjectOptions[0].id : ''
        }
        this.handleQuery()
      },
      initAbilityChart() {
        const chartDom = document.getElementById('abilityRadarChart')
        if (!chartDom) {
          logger.error('找不到雷达图DOM元素')
          return
        }

        this.abilityChartInstance = echarts.init(chartDom)

        // 设置一个最小的有效雷达图配置
        // 使用一个示例指标，避免空数据导致的错误
        const option = {
          title: {
            text: '能力雷达图'
          },
          tooltip: {},
          radar: {
            indicator: [
              { name: '等待数据...', max: 100 }
            ]
          },
          series: [{
            name: '能力水平',
            type: 'radar',
            data: [
              {
                value: [0],
                name: '能力水平',
                areaStyle: {
                  color: 'rgba(64, 158, 255, 0.6)'
                }
              }
            ]
          }]
        }

        // 使用try-catch包裹setOption调用，以捕获可能的错误
        try {
          this.abilityChartInstance.setOption(option)
        } catch (error) {
          logger.error('初始化雷达图失败', error)
        }
      },
      resizeCharts() {
        if (this.abilityChartInstance) {
          this.abilityChartInstance.resize()
        }
      },
      async fetchWeakPoints() {
        try {
          const { studentId, subjectId } = this.filterForm
          const response = await identifyWeakPoints(studentId, subjectId)
          this.weakPointsData = response.data
        } catch (error) {
          logger.error('获取薄弱环节数据失败', error)
          this.$message.error('获取薄弱环节数据失败')
        }
      },
      async fetchAbilityAssessment() {
        try {
          const { studentId, subjectId } = this.filterForm
          const response = await getStudentAbilityAssessment(studentId, subjectId)

          // 检查响应数据是否有效
          if (response && response.data) {
            this.abilityData = response.data
          } else {
            logger.warn('获取能力评估数据为空')
            this.abilityData = null
          }

          // 无论数据是否有效，都调用updateAbilityChart
          // 该方法已经增强，可以处理无效数据
          this.updateAbilityChart()
        } catch (error) {
          logger.error('获取能力评估数据失败', error)
          this.$message.error('获取能力评估数据失败')

          // 出错时清空数据并更新图表
          this.abilityData = null
          this.updateAbilityChart()
        }
      },
      async fetchLearningStatus() {
        try {
          const { studentId, subjectId } = this.filterForm
          const response = await getLearningStatusDiagnosis(studentId, subjectId)
          this.learningStatusData = response.data
        } catch (error) {
          logger.error('获取学习状态诊断数据失败', error)
          this.$message.error('获取学习状态诊断数据失败')
        }
      },
      async fetchRecommendedExercises() {
        try {
          const { studentId, subjectId } = this.filterForm
          const response = await getRecommendedExercises(studentId, subjectId)
          this.recommendedExercisesData = response.data
        } catch (error) {
          logger.error('获取推荐练习数据失败', error)
          this.$message.error('获取推荐练习数据失败')
        }
      },
      updateAbilityChart() {
        if (!this.abilityChartInstance) return

        // 如果没有能力数据，显示默认状态
        if (!this.abilityData) {
          this.abilityChartInstance.setOption({
            radar: {
              indicator: [
                { name: '暂无数据', max: 100 }
              ]
            },
            series: [{
              type: 'radar',
              name: '能力水平',
              data: [
                {
                  value: [0],
                  name: '能力水平',
                  areaStyle: {
                    color: 'rgba(64, 158, 255, 0.6)'
                  }
                }
              ]
            }]
          })
          return
        }

        const { abilityNames, abilityLevels } = this.abilityData

        // 确保abilityNames和abilityLevels是数组
        const names = Array.isArray(abilityNames) ? abilityNames : []
        const levels = Array.isArray(abilityLevels) ? abilityLevels : []

        // 如果没有能力名称或数据为空，显示默认状态
        if (names.length === 0) {
          this.abilityChartInstance.setOption({
            radar: {
              indicator: [
                { name: '暂无数据', max: 100 }
              ]
            },
            series: [{
              type: 'radar',
              name: '能力水平',
              data: [
                {
                  value: [0],
                  name: '能力水平',
                  areaStyle: {
                    color: 'rgba(64, 158, 255, 0.6)'
                  }
                }
              ]
            }]
          })
          return
        }

        // 创建指标数组
        const indicators = names.map(name => ({ name, max: 100 }))

        // 使用try-catch包裹setOption调用
        try {
          this.abilityChartInstance.setOption({
            radar: {
              indicator: indicators
            },
            series: [{
              type: 'radar',
              name: '能力水平',
              data: [
                {
                  value: levels,
                  name: '能力水平',
                  areaStyle: {
                    color: 'rgba(64, 158, 255, 0.6)'
                  }
                }
              ]
            }]
          })
        } catch (error) {
          logger.error('更新雷达图失败', error)
          // 出错时显示默认状态
          this.abilityChartInstance.setOption({
            radar: {
              indicator: [
                { name: '数据错误', max: 100 }
              ]
            },
            series: [{
              type: 'radar',
              name: '能力水平',
              data: [
                {
                  value: [0],
                  name: '能力水平',
                  areaStyle: {
                    color: 'rgba(255, 99, 71, 0.6)' // 错误状态使用不同颜色
                  }
                }
              ]
            }]
          })
        }
      },
      getMasteryLevelColor(level) {
        if (level < 60) return '#F56C6C'
        if (level < 80) return '#E6A23C'
        return '#67C23A'
      },
      getPriorityTagType(priority) {
        switch (priority) {
        case 3: return 'danger'
        case 2: return 'warning'
        default: return 'info'
        }
      },
      getPriorityLabel(priority) {
        switch (priority) {
        case 3: return '高'
        case 2: return '中'
        default: return '低'
        }
      },
      getDifficultyTagType(difficulty) {
        switch (difficulty) {
        case '困难': return 'danger'
        case '中等': return 'warning'
        default: return 'success'
        }
      },
      async generateSuggestions() {
        try {
          const { studentId, subjectId } = this.filterForm
          await generateLearningSuggestions(studentId, subjectId)
          this.$message.success('生成学习建议成功')
        } catch (error) {
          logger.error('生成学习建议失败', error)
          this.$message.error('生成学习建议失败')
        }
      },
      startExercise(exercise) {
        this.$message.info(`开始练习: ${exercise.title}`)
      // 这里可以跳转到练习页面或者打开练习对话框
      }
    }
  }
</script>

<style scoped>
.weak-points-analysis-container {
  padding: 20px;
}

.filter-container {
  margin-bottom: 20px;
}

.weak-points-card, .ability-assessment-card, .learning-status-card, .recommended-exercises-card {
  margin-bottom: 20px;
}

.chart {
  height: 300px;
  width: 100%;
}

.ability-evaluation, .status-evaluation {
  margin-top: 20px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.status-item {
  text-align: center;
  padding: 20px 0;
}

.status-label {
  margin-bottom: 10px;
  font-weight: bold;
}

.status-value {
  font-size: 24px;
  color: #409EFF;
  margin-top: 20px;
}
</style>
