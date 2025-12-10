<template>
  <div class="ai-tutoring-management">
    <div class="page-header">
      <h2>AI辅导管理</h2>
      <div class="header-actions">
        <el-select v-model="selectedStudent"
                   filterable
                   placeholder="选择学生"
                   @change="handleStudentChange">
          <el-option
            v-for="student in students"
            :key="student.id"
            :label="student.name"
            :value="student.id"/>
        </el-select>
        <el-button type="primary" @click="handleCreateTutoring" :disabled="!selectedStudent">创建辅导会话</el-button>
      </div>
    </div>

    <el-tabs v-model="activeTab" @tab-click="handleTabClick">
      <el-tab-pane label="活跃会话" name="active">
        <el-table
          v-loading="loading"
          :data="activeTutorings"
          style="width: 100%"
          empty-text="暂无活跃辅导会话">
          <el-table-column prop="title" label="会话标题" min-width="180"/>
          <el-table-column prop="type" label="会话类型" width="150">
            <template slot-scope="scope">
              {{ getTutoringTypeLabel(scope.row.type) }}
            </template>
          </el-table-column>
          <el-table-column prop="subjectId" label="学科" width="120">
            <template slot-scope="scope">
              {{ getSubjectName(scope.row.subjectId) }}
            </template>
          </el-table-column>
          <el-table-column prop="messageCount" label="消息数" width="100"/>
          <el-table-column prop="lastMessageTime" label="最后消息时间" width="180">
            <template slot-scope="scope">
              {{ formatDateTime(scope.row.lastMessageTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template slot-scope="scope">
              <el-button size="mini" @click="handleViewTutoring(scope.row)">查看</el-button>
              <el-button size="mini" type="success" @click="handleCompleteTutoring(scope.row)">完成</el-button>
              <el-button size="mini" type="danger" @click="handleDeleteTutoring(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="已完成会话" name="completed">
        <el-table
          v-loading="loading"
          :data="completedTutorings"
          style="width: 100%"
          empty-text="暂无已完成辅导会话">
          <el-table-column prop="title" label="会话标题" min-width="180"/>
          <el-table-column prop="type" label="会话类型" width="150">
            <template slot-scope="scope">
              {{ getTutoringTypeLabel(scope.row.type) }}
            </template>
          </el-table-column>
          <el-table-column prop="subjectId" label="学科" width="120">
            <template slot-scope="scope">
              {{ getSubjectName(scope.row.subjectId) }}
            </template>
          </el-table-column>
          <el-table-column prop="messageCount" label="消息数" width="100"/>
          <el-table-column prop="summary" label="会话摘要" min-width="200">
            <template slot-scope="scope">
              <el-tooltip :content="scope.row.summary || '无摘要'" placement="top" :disabled="!scope.row.summary">
                <span>{{ (scope.row.summary || '无摘要').substring(0, 30) }}{{ (scope.row.summary && scope.row.summary.length > 30) ? '...' : '' }}</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column prop="lastMessageTime" label="最后消息时间" width="180">
            <template slot-scope="scope">
              {{ formatDateTime(scope.row.lastMessageTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template slot-scope="scope">
              <el-button size="mini" @click="handleViewTutoring(scope.row)">查看</el-button>
              <el-button size="mini" type="danger" @click="handleDeleteTutoring(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="统计数据" name="statistics">
        <div v-if="selectedStudent && statistics" class="statistics-container">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-card class="statistic-card">
                <div class="statistic-title">总会话数</div>
                <div class="statistic-value">{{ statistics.totalSessions || 0 }}</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="statistic-card">
                <div class="statistic-title">活跃会话数</div>
                <div class="statistic-value">{{ statistics.activeSessions || 0 }}</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="statistic-card">
                <div class="statistic-title">已完成会话数</div>
                <div class="statistic-value">{{ statistics.completedSessions || 0 }}</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card class="statistic-card">
                <div class="statistic-title">总消息数</div>
                <div class="statistic-value">{{ statistics.totalMessages || 0 }}</div>
              </el-card>
            </el-col>
          </el-row>
        </div>
        <div v-else class="empty-statistics">
          <el-empty description="请选择学生查看统计数据"/>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 创建辅导会话对话框 -->
    <el-dialog title="创建辅导会话" :visible.sync="createDialogVisible" width="500px">
      <el-form :model="tutoringForm"
               :rules="tutoringRules"
               ref="tutoringForm"
               label-width="100px">
        <el-form-item label="会话标题" prop="title">
          <el-input v-model="tutoringForm.title" placeholder="请输入会话标题"/>
        </el-form-item>
        <el-form-item label="会话类型" prop="type">
          <el-select v-model="tutoringForm.type" placeholder="请选择会话类型" style="width: 100%">
            <el-option label="作业辅导" value="homework_help"/>
            <el-option label="概念讲解" value="concept_explanation"/>
            <el-option label="考试准备" value="exam_preparation"/>
            <el-option label="解题辅导" value="problem_solving"/>
            <el-option label="通用辅导" value="general"/>
          </el-select>
        </el-form-item>
        <el-form-item label="学科" prop="subjectId">
          <el-select v-model="tutoringForm.subjectId"
                     placeholder="请选择学科"
                     style="width: 100%"
                     clearable>
            <el-option
              v-for="subject in subjects"
              :key="subject.id || subject"
              :label="subject.name || subject"
              :value="subject.id || subject"/>
          </el-select>
        </el-form-item>
        <el-form-item label="知识点" prop="knowledgePointId">
          <el-select v-model="tutoringForm.knowledgePointId"
                     placeholder="请选择知识点"
                     style="width: 100%"
                     clearable>
            <el-option
              v-for="point in knowledgePoints"
              :key="point.id"
              :label="point.name"
              :value="point.id"/>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="createDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitCreateTutoring" :loading="submitting">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
  import { getStudentList } from '@/api/student'
  import { getSubjectList } from '@/api/course'
  import { getKnowledgePointsBySubject } from '@/api/knowledgePoint'
  import {
    createTutoring,
    getStudentTutorings,
    getStudentActiveTutorings,
    getStudentCompletedTutorings,
    updateTutoringStatus,
    deleteTutoring,
    getStudentTutoringStatistics,
    generateTutoringSummary
  } from '@/api/aiTutoring'
  import logger from '@/utils/logger'

  export default {
    name: 'AiTutoringManagement',
    data() {
      return {
        activeTab: 'active',
        selectedStudent: '',
        students: [],
        subjects: [],
        knowledgePoints: [],
        activeTutorings: [],
        completedTutorings: [],
        statistics: null,
        loading: false,
        createDialogVisible: false,
        submitting: false,
        tutoringForm: {
          title: '',
          type: 'general',
          subjectId: '',
          knowledgePointId: '',
          studentId: ''
        },
        tutoringRules: {
          title: [
            { required: true, message: '请输入会话标题', trigger: 'blur' },
            { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
          ],
          type: [
            { required: true, message: '请选择会话类型', trigger: 'change' }
          ]
        }
      }
    },
    created() {
      this.fetchStudents()
      this.fetchSubjects()
    },
    methods: {
      // 获取学生列表
      async fetchStudents() {
        try {
          const response = await getStudentList()
          const data = response.data || []
          this.students = data.map(student => ({
            id: student.id,
            name: student.name
          }))
        } catch (error) {
          logger.error('获取学生列表失败', error)
          this.$message.error('获取学生列表失败')
        }
      },

      // 获取学科列表
      async fetchSubjects() {
        try {
          const response = await getSubjectList()
          this.subjects = response.data.map(subject => ({
            id: subject.id || subject,
            name: subject
          }))
        } catch (error) {
          logger.error('获取学科列表失败', error)
          this.$message.error('获取学科列表失败')
        }
      },

      // 获取知识点列表
      async fetchKnowledgePoints(subjectId) {
        if (!subjectId) {
          this.knowledgePoints = []
          return
        }

        try {
          const response = await getKnowledgePointsBySubject(subjectId)
          this.knowledgePoints = response.data
        } catch (error) {
          logger.error('获取知识点列表失败', error)
          this.$message.error('获取知识点列表失败')
        }
      },

      // 处理学生变更
      async handleStudentChange() {
        if (this.selectedStudent) {
          this.fetchData()
        } else {
          this.activeTutorings = []
          this.completedTutorings = []
          this.statistics = null
        }
      },

      // 处理标签页点击
      handleTabClick() {
        if (this.selectedStudent) {
          this.fetchData()
        }
      },

      // 获取数据
      async fetchData() {
        if (!this.selectedStudent) return

        this.loading = true

        try {
          if (this.activeTab === 'active') {
            const response = await getStudentActiveTutorings(this.selectedStudent)
            this.activeTutorings = response.data
          } else if (this.activeTab === 'completed') {
            const response = await getStudentCompletedTutorings(this.selectedStudent)
            this.completedTutorings = response.data
          } else if (this.activeTab === 'statistics') {
            const response = await getStudentTutoringStatistics(this.selectedStudent)
            this.statistics = response.data
          }
        } catch (error) {
          logger.error('获取数据失败', error)
          this.$message.error('获取数据失败')
        } finally {
          this.loading = false
        }
      },

      // 处理创建辅导会话
      handleCreateTutoring() {
        this.tutoringForm = {
          title: '',
          type: 'general',
          subjectId: '',
          knowledgePointId: '',
          studentId: this.selectedStudent
        }
        this.createDialogVisible = true
      },

      // 提交创建辅导会话
      submitCreateTutoring() {
        this.$refs.tutoringForm.validate(async valid => {
          if (valid) {
            this.submitting = true

            try {
              const response = await createTutoring(this.tutoringForm)

              this.$message.success('创建辅导会话成功')
              this.createDialogVisible = false

              // 刷新数据
              this.activeTab = 'active'
              this.fetchData()

              // 跳转到辅导会话页面
              this.$router.push({
                name: 'AiTutoringDetail',
                params: { id: response.data.id }
              })
            } catch (error) {
              logger.error('创建辅导会话失败', error)
              this.$message.error('创建辅导会话失败')
            } finally {
              this.submitting = false
            }
          }
        })
      },

      // 处理查看辅导会话
      handleViewTutoring(tutoring) {
        this.$router.push({
          name: 'AiTutoringDetail',
          params: { id: tutoring.id }
        })
      },

      // 处理完成辅导会话
      async handleCompleteTutoring(tutoring) {
        try {
          await this.$confirm('确认将该辅导会话标记为已完成？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          })

          await updateTutoringStatus(tutoring.id, 'completed')

          // 生成摘要
          await generateTutoringSummary(tutoring.id)

          this.$message.success('辅导会话已完成')

          // 刷新数据
          this.fetchData()
        } catch (error) {
          if (error !== 'cancel') {
            logger.error('完成辅导会话失败', error)
            this.$message.error('完成辅导会话失败')
          }
        }
      },

      // 处理删除辅导会话
      async handleDeleteTutoring(tutoring) {
        try {
          await this.$confirm('确认删除该辅导会话？删除后无法恢复！', '警告', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'error'
          })

          await deleteTutoring(tutoring.id)

          this.$message.success('删除辅导会话成功')

          // 刷新数据
          this.fetchData()
        } catch (error) {
          if (error !== 'cancel') {
            logger.error('删除辅导会话失败', error)
            this.$message.error('删除辅导会话失败')
          }
        }
      },

      // 获取会话类型标签
      getTutoringTypeLabel(type) {
        const typeMap = {
          'homework_help': '作业辅导',
          'concept_explanation': '概念讲解',
          'exam_preparation': '考试准备',
          'problem_solving': '解题辅导',
          'general': '通用辅导'
        }
        return typeMap[type] || type
      },

      // 获取学科名称
      getSubjectName(subjectId) {
        if (!subjectId) return '通用'
        const subject = this.subjects.find(s => s.id === subjectId)
        return subject ? subject.name : subjectId
      },

      // 格式化日期时间
      formatDateTime(dateTime) {
        if (!dateTime) return ''
        const date = new Date(dateTime)
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
      }
    },
    watch: {
      'tutoringForm.subjectId'(newVal) {
        this.fetchKnowledgePoints(newVal)
      }
    }
  }
</script>

<style scoped>
.ai-tutoring-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.statistic-card {
  text-align: center;
  padding: 20px;
}

.statistic-title {
  font-size: 16px;
  color: #606266;
  margin-bottom: 10px;
}

.statistic-value {
  font-size: 28px;
  font-weight: bold;
  color: #409EFF;
}

.statistics-container {
  margin-top: 20px;
}

.empty-statistics {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}
</style>
