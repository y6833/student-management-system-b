<template>
  <div class="ai-comment-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 学生评语生成</span>
        <el-button type="primary"
                   size="small"
                   @click="handleBatchGenerate"
                   :loading="batchLoading">
          <i class="el-icon-magic-stick"></i> 批量生成评语
        </el-button>
      </div>

      <!-- 筛选条件 -->
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="年级">
          <el-select v-model="filterForm.grade" placeholder="请选择年级" clearable>
            <el-option
              v-for="item in gradeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="班级">
          <el-select v-model="filterForm.classId" placeholder="请选择班级" clearable>
            <el-option
              v-for="item in classOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="考试">
          <el-select v-model="filterForm.examName" placeholder="请选择考试" clearable>
            <el-option
              v-for="item in examOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 学生列表 -->
      <el-table
        :data="studentList"
        border
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="studentId" label="学号" width="120" />
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="grade" label="年级" width="100" />
        <el-table-column prop="className" label="班级" width="120" />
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
        <el-table-column prop="comment" label="当前评语" min-width="200">
          <template slot-scope="scope">
            <div class="comment-cell">
              {{ scope.row.comment || '暂无评语' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="handleGenerateSingle(scope.row)"
              :loading="scope.row.generating"
            >
              <i class="el-icon-magic-stick"></i> 生成评语
            </el-button>
            <el-button
              type="text"
              size="small"
              @click="handleViewDetail(scope.row)"
            >
              <i class="el-icon-view"></i> 查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.pageNum"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        style="margin-top: 20px; text-align: right;"
      />
    </el-card>

    <!-- 评语生成对话框 -->
    <el-dialog
      title="AI 生成评语"
      :visible.sync="commentDialogVisible"
      width="800px"
      :close-on-click-modal="false"
    >
      <div v-loading="generating">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="姓名">{{ currentStudent.name }}</el-descriptions-item>
          <el-descriptions-item label="学号">{{ currentStudent.studentId }}</el-descriptions-item>
          <el-descriptions-item label="年级">{{ currentStudent.grade }}</el-descriptions-item>
          <el-descriptions-item label="班级">{{ currentStudent.className }}</el-descriptions-item>
          <el-descriptions-item label="平均分">
            <span :class="getScoreClass(currentStudent.averageScore)">
              {{ currentStudent.averageScore || '-' }}
            </span>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">成绩详情</el-divider>
        <el-table :data="currentStudent.scores" border size="small">
          <el-table-column prop="subject" label="科目" width="120" />
          <el-table-column prop="score"
                           label="分数"
                           width="100"
                           align="center">
            <template slot-scope="scope">
              <span :class="getScoreClass(scope.row.score)">
                {{ scope.row.score }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="rank"
                           label="排名"
                           width="100"
                           align="center" />
          <el-table-column prop="comment" label="备注" />
        </el-table>

        <el-divider content-position="left">生成的评语</el-divider>
        <el-input
          v-model="generatedComment"
          type="textarea"
          :rows="8"
          placeholder="AI正在生成评语，请稍候..."
        />
      </div>

      <div slot="footer" class="dialog-footer">
        <el-button @click="commentDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveComment" :disabled="!generatedComment.trim()">
          保存评语
        </el-button>
        <el-button type="success" @click="handleRegenerate" :loading="generating">
          重新生成
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getStuScorePage, updataProposal } from '@/api/scores'
  import { getExamList } from '@/api/scores'
  import { getGradeList, getClassListBygradeId } from '@/api/class'
  import logger from '@/utils/logger'

  export default {
    name: 'AICommentGeneration',
    data() {
      return {
        loading: false,
        batchLoading: false,
        generating: false,
        filterForm: {
          grade: '',
          classId: '',
          examName: ''
        },
        studentList: [],
        selectedStudents: [],
        pagination: {
          pageNum: 1,
          pageSize: 20,
          total: 0
        },
        gradeOptions: [],
        classOptions: [],
        examOptions: [],
        commentDialogVisible: false,
        currentStudent: {},
        generatedComment: ''
      }
    },
    created() {
      this.loadExams()
      this.loadGrades()
      this.loadStudents()
    },
    methods: {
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

      // 加载学生列表
      async loadStudents() {
        this.loading = true
        try {
          const params = {
            pageNum: this.pagination.pageNum,
            pageSize: this.pagination.pageSize,
            grade: this.filterForm.grade,
            classId: this.filterForm.classId,
            examName: this.filterForm.examName
          }

          const res = await getStuScorePage(params)
          if (res.code === 200) {
            this.studentList = (res.data.records || []).map(item => ({
              ...item,
              generating: false
            }))
            this.pagination.total = res.data.total || 0
          }
        } catch (error) {
          logger.error('加载学生列表失败', error)
          this.$message.error('加载学生数据失败')
        } finally {
          this.loading = false
        }
      },

      // 查询
      handleQuery() {
        this.pagination.pageNum = 1
        this.loadStudents()
      },

      // 重置筛选
      resetFilter() {
        this.filterForm = {
          grade: '',
          classId: '',
          examName: ''
        }
        this.classOptions = []
        this.handleQuery()
      },

      // 选择变化
      handleSelectionChange(selection) {
        this.selectedStudents = selection
      },

      // 生成单个学生评语
      async handleGenerateSingle(student) {
        this.currentStudent = { ...student }
        this.commentDialogVisible = true
        this.generatedComment = ''
        await this.generateComment(student)
      },

      // 批量生成评语
      async handleBatchGenerate() {
        if (this.selectedStudents.length === 0) {
          this.$message.warning('请先选择要生成评语的学生')
          return
        }

        this.$confirm(`确定要为选中的 ${this.selectedStudents.length} 名学生批量生成评语吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(async () => {
          this.batchLoading = true
          let successCount = 0
          let failCount = 0

          for (let i = 0; i < this.selectedStudents.length; i++) {
            const student = this.selectedStudents[i]
            try {
              this.$set(student, 'generating', true)
              const comment = await this.generateCommentText(student)
              if (comment) {
                await this.saveComment(student.studentId, comment)
                student.comment = comment
                successCount++
              } else {
                failCount++
              }
            } catch (error) {
              logger.error(`生成学生 ${student.name} 的评语失败`, error)
              failCount++
            } finally {
              this.$set(student, 'generating', false)
            }

            // 每处理一个学生稍微延迟，避免请求过快
            if (i < this.selectedStudents.length - 1) {
              await new Promise(resolve => setTimeout(resolve, 500))
            }
          }

          this.batchLoading = false
          this.$message.success(`批量生成完成：成功 ${successCount} 个，失败 ${failCount} 个`)
          this.loadStudents()
        }).catch(() => {})
      },

      // 生成评语（用于对话框）
      async generateComment(student) {
        this.generating = true
        try {
          const comment = await this.generateCommentText(student)
          this.generatedComment = comment || '生成失败，请重试'
        } catch (error) {
          logger.error('生成评语失败', error)
          this.$message.error('生成评语失败：' + (error.message || '未知错误'))
          this.generatedComment = '生成失败：' + (error.message || '未知错误')
        } finally {
          this.generating = false
        }
      },

      // 生成评语文本
      async generateCommentText(student) {
        const studentData = {
          name: student.name,
          grade: student.grade,
          className: student.className,
          scores: student.scores || [],
          performance: student.performance || '',
          strengths: student.strengths || '',
          weaknesses: student.weaknesses || ''
        }

        return await aiUtils.generateStudentComment(studentData)
      },

      // 保存评语
      async handleSaveComment() {
        if (!this.generatedComment.trim()) {
          this.$message.warning('评语内容不能为空')
          return
        }

        try {
          await this.saveComment(this.currentStudent.studentId, this.generatedComment)
          this.$message.success('评语保存成功')
          this.commentDialogVisible = false
          this.loadStudents()
        } catch (error) {
          logger.error('保存评语失败', error)
          this.$message.error('保存评语失败')
        }
      },

      // 保存评语到后端
      async saveComment(studentId, comment) {
        const res = await updataProposal({
          studentId,
          proposal: comment
        })
        if (res.code !== 200) {
          throw new Error(res.message || '保存失败')
        }
        return res
      },

      // 重新生成
      async handleRegenerate() {
        await this.generateComment(this.currentStudent)
      },

      // 查看详情
      handleViewDetail(student) {
        this.currentStudent = { ...student }
        this.generatedComment = student.comment || ''
        this.commentDialogVisible = true
      },

      // 获取分数样式类
      getScoreClass(score) {
        if (!score && score !== 0) return ''
        if (score >= 90) return 'score-excellent'
        if (score >= 80) return 'score-good'
        if (score >= 60) return 'score-pass'
        return 'score-fail'
      },

      // 分页大小改变
      handleSizeChange(size) {
        this.pagination.pageSize = size
        this.loadStudents()
      },

      // 当前页改变
      handleCurrentChange(page) {
        this.pagination.pageNum = page
        this.loadStudents()
      }
    },
    watch: {
      'filterForm.grade'() {
        this.loadClasses()
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-comment-container {
    padding: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .filter-form {
    margin-bottom: 20px;
  }

  .comment-cell {
    max-height: 60px;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    line-height: 1.5;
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

  .dialog-footer {
    text-align: right;
  }
</style>

