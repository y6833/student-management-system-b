<template>
  <div class="ai-resource-recommend-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 学习资源推荐</span>
      </div>

      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="选择学生" required>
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
          <el-select v-model="filterForm.subjectId"
                     placeholder="请选择学科"
                     clearable
                     @change="loadResources">
            <el-option
              v-for="item in subjectOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="推荐类型">
          <el-select v-model="filterForm.recommendType" placeholder="请选择推荐类型">
            <el-option label="基于薄弱环节" value="weakPoints" />
            <el-option label="基于学习目标" value="goals" />
            <el-option label="综合推荐" value="comprehensive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleGenerateRecommendation" :loading="generating">
            <i class="el-icon-magic-stick"></i> 生成AI推荐
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 学生信息卡片 -->
      <el-card v-if="currentStudent" style="margin-bottom: 20px;">
        <div slot="header">
          <span>学生信息</span>
        </div>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="姓名">{{ currentStudent.name }}</el-descriptions-item>
          <el-descriptions-item label="年级">{{ currentStudent.grade || '-' }}</el-descriptions-item>
          <el-descriptions-item label="班级">{{ currentStudent.className || '-' }}</el-descriptions-item>
          <el-descriptions-item label="当前水平">
            <el-tag :type="getLevelTagType(currentStudent.level)">
              {{ currentStudent.level || '中等' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="平均分">
            <span :class="getScoreClass(currentStudent.averageScore)">
              {{ currentStudent.averageScore || '-' }}
            </span>
          </el-descriptions-item>
        </el-descriptions>

        <!-- 薄弱环节 -->
        <div v-if="weakPoints.length > 0" style="margin-top: 16px;">
          <div style="margin-bottom: 8px; font-weight: bold;">薄弱环节：</div>
          <el-tag
            v-for="(point, index) in weakPoints"
            :key="index"
            type="danger"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ point }}
          </el-tag>
        </div>
      </el-card>

      <!-- 可用的学习资源列表 -->
      <el-card v-if="availableResources.length > 0" style="margin-bottom: 20px;">
        <div slot="header">
          <span>可选学习资源（{{ availableResources.length }}个）</span>
          <el-button
            type="text"
            style="float: right;"
            @click="selectAllResources"
          >
            全选
          </el-button>
        </div>
        <el-table
          ref="resourceTable"
          :data="availableResources"
          border
          @selection-change="handleResourceSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="title" label="资源标题" min-width="200" />
          <el-table-column prop="resourceType" label="类型" width="120">
            <template slot-scope="scope">
              <el-tag size="small">{{ scope.row.resourceType || '未知' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="difficultyLevel" label="难度" width="100">
            <template slot-scope="scope">
              <el-tag :type="getDifficultyTagType(scope.row.difficultyLevel)" size="small">
                {{ getDifficultyText(scope.row.difficultyLevel) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="duration" label="时长" width="100">
            <template slot-scope="scope">
              {{ scope.row.duration || '-' }}分钟
            </template>
          </el-table-column>
          <el-table-column prop="description"
                           label="描述"
                           min-width="200"
                           show-overflow-tooltip />
          <el-table-column label="操作" width="120">
            <template slot-scope="scope">
              <el-button
                type="text"
                size="small"
                @click="viewResourceDetail(scope.row)"
              >
                查看详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- AI推荐结果 -->
      <el-card v-if="recommendationResult" style="margin-bottom: 20px;">
        <div slot="header">
          <span>AI 推荐建议</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="generating"
          >
            <i class="el-icon-refresh"></i> 重新生成
          </el-button>
        </div>
        <div class="recommendation-content" v-html="formatRecommendation(recommendationResult)"></div>
      </el-card>

      <!-- 推荐资源列表 -->
      <el-card v-if="recommendedResources.length > 0">
        <div slot="header">
          <span>推荐的学习资源（{{ recommendedResources.length }}个）</span>
        </div>
        <el-table :data="recommendedResources" border>
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column prop="title" label="资源标题" min-width="200" />
          <el-table-column prop="resourceType" label="类型" width="120">
            <template slot-scope="scope">
              <el-tag size="small">{{ scope.row.resourceType || '未知' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="difficultyLevel" label="难度" width="100">
            <template slot-scope="scope">
              <el-tag :type="getDifficultyTagType(scope.row.difficultyLevel)" size="small">
                {{ getDifficultyText(scope.row.difficultyLevel) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="priority"
                           label="优先级"
                           width="100"
                           align="center">
            <template slot-scope="scope">
              <el-rate
                v-model="scope.row.priority"
                :max="5"
                disabled
                show-score
                text-color="#ff9900"
              />
            </template>
          </el-table-column>
          <el-table-column prop="duration" label="时长" width="100">
            <template slot-scope="scope">
              {{ scope.row.duration || '-' }}分钟
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template slot-scope="scope">
              <el-button
                type="text"
                size="small"
                @click="viewResourceDetail(scope.row)"
              >
                <i class="el-icon-view"></i> 查看
              </el-button>
              <el-button
                type="text"
                size="small"
                @click="addToLearningPlan(scope.row)"
              >
                <i class="el-icon-plus"></i> 加入学习计划
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 操作按钮 -->
      <div class="action-buttons" style="margin-top: 20px;">
        <el-button
          type="info"
          @click="handleExport"
          :disabled="!recommendationResult"
        >
          <i class="el-icon-download"></i> 导出推荐报告
        </el-button>
      </div>

      <!-- 资源详情对话框 -->
      <el-dialog
        title="资源详情"
        :visible.sync="resourceDetailDialogVisible"
        width="800px"
      >
        <div v-if="selectedResource">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="标题" :span="2">{{ selectedResource.title }}</el-descriptions-item>
            <el-descriptions-item label="类型">{{ selectedResource.resourceType }}</el-descriptions-item>
            <el-descriptions-item label="难度">{{ getDifficultyText(selectedResource.difficultyLevel) }}</el-descriptions-item>
            <el-descriptions-item label="时长">{{ selectedResource.duration }}分钟</el-descriptions-item>
            <el-descriptions-item label="作者">{{ selectedResource.author || '-' }}</el-descriptions-item>
          </el-descriptions>
          <el-divider content-position="left">描述</el-divider>
          <p>{{ selectedResource.description || '无描述' }}</p>
          <el-divider content-position="left">资源链接</el-divider>
          <el-link :href="selectedResource.url" target="_blank" type="primary">
            {{ selectedResource.url || '-' }}
          </el-link>
        </div>
      </el-dialog>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getStudentList } from '@/api/student'
  import { getSubjectList } from '@/api/course'
  import {
    getLearningResources,
    recommendResourcesByWeakPoints,
    recommendResourcesByHistory
  } from '@/api/learningResource'
  import { identifyWeakPoints } from '@/api/learningDiagnosis'
  import logger from '@/utils/logger'

  export default {
    name: 'AIResourceRecommend',
    data() {
      return {
        generating: false,
        filterForm: {
          studentId: '',
          subjectId: '',
          recommendType: 'weakPoints'
        },
        studentOptions: [],
        subjectOptions: [],
        currentStudent: null,
        weakPoints: [],
        availableResources: [],
        selectedResources: [],
        recommendedResources: [],
        recommendationResult: '',
        resourceDetailDialogVisible: false,
        selectedResource: null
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
        if (!studentId) {
          this.currentStudent = null
          this.weakPoints = []
          return
        }

        const student = this.studentOptions.find(s => s.id === studentId)
        if (student) {
          this.currentStudent = { ...student }
          // 加载学生详细信息
          await this.loadStudentDetails(studentId)
          // 如果有学科选择，加载资源
          if (this.filterForm.subjectId) {
            await this.loadResources()
          }
        }
      },

      // 加载学生详细信息
      async loadStudentDetails(studentId) {
        try {
          // 加载薄弱环节
          if (this.filterForm.subjectId) {
            const subject = this.subjectOptions.find(s => s.id === this.filterForm.subjectId)
            if (subject) {
              try {
                const res = await identifyWeakPoints(studentId, subject.id)
                if (res.code === 200 && res.data) {
                  this.weakPoints = res.data.map(item => item.knowledgeName || item.name).filter(Boolean)
                }
              } catch (error) {
                logger.warn('加载薄弱环节失败', error)
              }
            }
          }
        } catch (error) {
          logger.error('加载学生详情失败', error)
        }
      },

      // 加载学习资源
      async loadResources() {
        if (!this.filterForm.subjectId) {
          this.availableResources = []
          return
        }

        try {
          const res = await getLearningResources(this.filterForm.subjectId, '', '', '')
          if (res.code === 200 && res.data) {
            this.availableResources = res.data.map(resource => ({
              ...resource,
              priority: 3 // 默认优先级
            }))
          }
        } catch (error) {
          logger.error('加载学习资源失败', error)
          this.$message.warning('加载学习资源失败')
        }
      },

      // 选择所有资源
      selectAllResources() {
        this.$refs.resourceTable && this.$refs.resourceTable.toggleAllSelection()
      },

      // 资源选择变化
      handleResourceSelectionChange(selection) {
        this.selectedResources = selection
      },

      // 生成AI推荐
      async handleGenerateRecommendation() {
        if (!this.filterForm.studentId) {
          this.$message.warning('请选择学生')
          return
        }

        // 如果没有选择资源，先加载推荐资源
        if (this.selectedResources.length === 0) {
          await this.loadRecommendedResources()
        }

        const resourcesToRecommend = this.selectedResources.length > 0
          ? this.selectedResources
          : this.recommendedResources

        if (resourcesToRecommend.length === 0) {
          this.$message.warning('没有可推荐的学习资源，请先选择资源或加载推荐资源')
          return
        }

        this.generating = true
        try {
          // 加载学习目标（如果有）
          const learningGoals = []

          const recommendParams = {
            studentName: this.currentStudent?.name || '',
            resources: resourcesToRecommend,
            weakPoints: this.weakPoints,
            learningGoals: learningGoals,
            currentLevel: this.currentStudent?.level || '中等',
            subject: this.subjectOptions.find(s => s.id === this.filterForm.subjectId)?.name || '',
            recentPerformance: this.currentStudent?.recentPerformance || ''
          }

          const result = await aiUtils.generateResourceRecommendation(recommendParams)
          this.recommendationResult = result
          this.recommendedResources = resourcesToRecommend.map((r, index) => ({
            ...r,
            priority: resourcesToRecommend.length - index // 简单的优先级设置
          }))

          this.$message.success('推荐建议生成成功！')
        } catch (error) {
          logger.error('生成推荐建议失败', error)
          this.$message.error('生成失败：' + (error.message || '未知错误'))
        } finally {
          this.generating = false
        }
      },

      // 加载推荐资源
      async loadRecommendedResources() {
        if (!this.filterForm.studentId || !this.filterForm.subjectId) {
          return
        }

        try {
          let res
          if (this.filterForm.recommendType === 'weakPoints') {
            res = await recommendResourcesByWeakPoints(this.filterForm.studentId, this.filterForm.subjectId, 10)
          } else if (this.filterForm.recommendType === 'history') {
            res = await recommendResourcesByHistory(this.filterForm.studentId, 10)
          } else {
            // 综合推荐：使用薄弱环节推荐
            res = await recommendResourcesByWeakPoints(this.filterForm.studentId, this.filterForm.subjectId, 10)
          }

          if (res.code === 200 && res.data) {
            this.recommendedResources = res.data.map((r, index) => ({
              ...r,
              priority: res.data.length - index
            }))
            this.selectedResources = res.data
          } else {
            // 如果后端没有推荐接口，使用所有可用资源
            this.recommendedResources = this.availableResources.slice(0, 10).map((r, index) => ({
              ...r,
              priority: 10 - index
            }))
            this.selectedResources = this.availableResources.slice(0, 10)
          }
        } catch (error) {
          logger.warn('加载推荐资源失败，使用可用资源', error)
          // 使用前10个可用资源
          this.recommendedResources = this.availableResources.slice(0, 10).map((r, index) => ({
            ...r,
            priority: 10 - index
          }))
          this.selectedResources = this.availableResources.slice(0, 10)
        }
      },

      // 重新生成
      async handleRegenerate() {
        await this.handleGenerateRecommendation()
      },

      // 格式化推荐结果
      formatRecommendation(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      // 查看资源详情
      viewResourceDetail(resource) {
        this.selectedResource = resource
        this.resourceDetailDialogVisible = true
      },

      // 加入学习计划
      addToLearningPlan(_resource) {
        // TODO: 实现加入学习计划的功能
        this.$message.info('加入学习计划功能待实现')
      },

      // 获取难度标签类型
      getDifficultyTagType(level) {
        if (!level) return 'info'
        if (level >= 4) return 'danger'
        if (level >= 3) return 'warning'
        return 'success'
      },

      // 获取难度文本
      getDifficultyText(level) {
        if (!level && level !== 0) return '未知'
        const levels = ['简单', '较简单', '中等', '较难', '困难']
        return levels[level - 1] || '中等'
      },

      // 获取水平标签类型
      getLevelTagType(level) {
        const types = {
          '优秀': 'success',
          '良好': 'primary',
          '中等': 'warning',
          '待提升': 'danger'
        }
        return types[level] || 'info'
      },

      // 获取分数样式类
      getScoreClass(score) {
        if (!score && score !== 0) return ''
        if (score >= 90) return 'score-excellent'
        if (score >= 80) return 'score-good'
        if (score >= 60) return 'score-pass'
        return 'score-fail'
      },

      // 重置筛选
      resetFilter() {
        this.filterForm = {
          studentId: '',
          subjectId: '',
          recommendType: 'weakPoints'
        }
        this.currentStudent = null
        this.weakPoints = []
        this.availableResources = []
        this.selectedResources = []
        this.recommendedResources = []
        this.recommendationResult = ''
      },

      // 导出推荐报告
      handleExport() {
        if (!this.recommendationResult) return

        let content = 'AI 学习资源推荐报告\n'
        content += `学生：${this.currentStudent?.name || ''}\n`
        const subject = this.subjectOptions.find(s => s.id === this.filterForm.subjectId)
        content += `学科：${subject ? subject.name : ''}\n`
        content += `推荐类型：${this.filterForm.recommendType === 'weakPoints' ? '基于薄弱环节' : this.filterForm.recommendType === 'goals' ? '基于学习目标' : '综合推荐'}\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.recommendationResult.replace(/<br>/g, '\n')

        if (this.recommendedResources.length > 0) {
          content += `\n\n${'='.repeat(50)}\n\n`
          content += '推荐资源列表：\n'
          this.recommendedResources.forEach((resource, index) => {
            content += `${index + 1}. ${resource.title}\n`
            content += `   类型：${resource.resourceType || '未知'}\n`
            content += `   难度：${this.getDifficultyText(resource.difficultyLevel)}\n`
            content += `   时长：${resource.duration || '-'}分钟\n\n`
          })
        }

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI资源推荐_${this.currentStudent?.name || '学生'}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('推荐报告已导出')
      }
    },
    watch: {
      'filterForm.subjectId'() {
        if (this.filterForm.studentId) {
          this.loadStudentDetails(this.filterForm.studentId)
        }
        this.loadResources()
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-resource-recommend-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .filter-form {
    margin-bottom: 20px;
  }

  .recommendation-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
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

  .action-buttons {
    text-align: right;
  }
</style>

