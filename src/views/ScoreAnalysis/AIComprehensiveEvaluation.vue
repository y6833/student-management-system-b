<template>
  <div class="ai-evaluation-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 综合素质评价</span>
        <el-button type="primary"
                   size="small"
                   @click="handleBatchGenerate"
                   :loading="batchLoading">
          <i class="el-icon-magic-stick"></i> 批量生成评价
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
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="handleGenerateSingle(scope.row)"
              :loading="scope.row.generating"
            >
              <i class="el-icon-magic-stick"></i> 生成评价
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

    <!-- 评价生成对话框 -->
    <el-dialog
      title="AI 综合素质评价"
      :visible.sync="evaluationDialogVisible"
      width="900px"
      :close-on-click-modal="false"
    >
      <div v-loading="generating">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="姓名">{{ currentStudent.name }}</el-descriptions-item>
          <el-descriptions-item label="学号">{{ currentStudent.studentId }}</el-descriptions-item>
          <el-descriptions-item label="年级">{{ currentStudent.grade }}</el-descriptions-item>
          <el-descriptions-item label="班级">{{ currentStudent.className }}</el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">各维度表现（可编辑）</el-divider>

        <el-form :model="evaluationForm" label-width="120px">
          <el-form-item label="学业表现">
            <el-input
              v-model="evaluationForm.academicPerformance"
              type="textarea"
              :rows="2"
              placeholder="描述学生的学业表现"
            />
          </el-form-item>
          <el-form-item label="品德表现">
            <el-input
              v-model="evaluationForm.moralPerformance"
              type="textarea"
              :rows="2"
              placeholder="描述学生的品德表现"
            />
          </el-form-item>
          <el-form-item label="体育表现">
            <el-input
              v-model="evaluationForm.physicalPerformance"
              type="textarea"
              :rows="2"
              placeholder="描述学生的体育表现"
            />
          </el-form-item>
          <el-form-item label="美育表现">
            <el-input
              v-model="evaluationForm.aestheticPerformance"
              type="textarea"
              :rows="2"
              placeholder="描述学生的美育表现"
            />
          </el-form-item>
          <el-form-item label="劳动表现">
            <el-input
              v-model="evaluationForm.laborPerformance"
              type="textarea"
              :rows="2"
              placeholder="描述学生的劳动表现"
            />
          </el-form-item>
          <el-form-item label="总体评价等级">
            <el-select v-model="evaluationForm.overallRating" placeholder="请选择">
              <el-option label="优秀" value="优秀" />
              <el-option label="良好" value="良好" />
              <el-option label="合格" value="合格" />
              <el-option label="待改进" value="待改进" />
            </el-select>
          </el-form-item>
        </el-form>

        <el-divider content-position="left">生成的评价报告</el-divider>
        <el-input
          v-model="generatedEvaluation"
          type="textarea"
          :rows="12"
          placeholder="AI正在生成评价报告，请稍候..."
        />
      </div>

      <div slot="footer" class="dialog-footer">
        <el-button @click="evaluationDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveEvaluation" :disabled="!generatedEvaluation.trim()">
          保存评价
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
  import { getStuScorePage } from '@/api/scores'
  import { getGradeList, getClassListBygradeId } from '@/api/class'
  import logger from '@/utils/logger'

  export default {
    name: 'AIComprehensiveEvaluation',
    data() {
      return {
        loading: false,
        batchLoading: false,
        generating: false,
        filterForm: {
          grade: '',
          classId: ''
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
        evaluationDialogVisible: false,
        currentStudent: {},
        evaluationForm: {
          academicPerformance: '',
          moralPerformance: '',
          physicalPerformance: '',
          aestheticPerformance: '',
          laborPerformance: '',
          overallRating: ''
        },
        generatedEvaluation: ''
      }
    },
    created() {
      this.loadGrades()
      this.loadStudents()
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
            classId: this.filterForm.classId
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
          classId: ''
        }
        this.classOptions = []
        this.handleQuery()
      },

      // 选择变化
      handleSelectionChange(selection) {
        this.selectedStudents = selection
      },

      // 生成单个学生评价
      async handleGenerateSingle(student) {
        this.currentStudent = { ...student }
        this.evaluationDialogVisible = true
        this.generatedEvaluation = ''

        // 初始化评价表单
        this.evaluationForm = {
          academicPerformance: student.academicPerformance || `平均分${student.averageScore || '未知'}，成绩${this.getPerformanceLevel(student.averageScore)}`,
          moralPerformance: student.moralPerformance || '',
          physicalPerformance: student.physicalPerformance || '',
          aestheticPerformance: student.aestheticPerformance || '',
          laborPerformance: student.laborPerformance || '',
          overallRating: student.overallRating || ''
        }

        await this.generateEvaluation(student)
      },

      // 批量生成评价
      async handleBatchGenerate() {
        if (this.selectedStudents.length === 0) {
          this.$message.warning('请先选择要生成评价的学生')
          return
        }

        this.$confirm(`确定要为选中的 ${this.selectedStudents.length} 名学生批量生成评价吗？`, '提示', {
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
              await this.generateEvaluationText(student)
              successCount++
            } catch (error) {
              logger.error(`生成学生 ${student.name} 的评价失败`, error)
              failCount++
            } finally {
              this.$set(student, 'generating', false)
            }

            if (i < this.selectedStudents.length - 1) {
              await new Promise(resolve => setTimeout(resolve, 500))
            }
          }

          this.batchLoading = false
          this.$message.success(`批量生成完成：成功 ${successCount} 个，失败 ${failCount} 个`)
          this.loadStudents()
        }).catch(() => {})
      },

      // 生成评价（用于对话框）
      async generateEvaluation(student) {
        this.generating = true
        try {
          const evaluation = await this.generateEvaluationText(student)
          this.generatedEvaluation = evaluation || '生成失败，请重试'
        } catch (error) {
          logger.error('生成评价失败', error)
          this.$message.error('生成评价失败：' + (error.message || '未知错误'))
          this.generatedEvaluation = '生成失败：' + (error.message || '未知错误')
        } finally {
          this.generating = false
        }
      },

      // 生成评价文本
      async generateEvaluationText(student) {
        const evalParams = {
          studentName: student.name,
          academicPerformance: this.evaluationForm.academicPerformance,
          moralPerformance: this.evaluationForm.moralPerformance,
          physicalPerformance: this.evaluationForm.physicalPerformance,
          aestheticPerformance: this.evaluationForm.aestheticPerformance,
          laborPerformance: this.evaluationForm.laborPerformance,
          overallRating: this.evaluationForm.overallRating,
          strengths: student.strengths || [],
          weaknesses: student.weaknesses || []
        }

        return await aiUtils.generateComprehensiveEvaluation(evalParams)
      },

      // 重新生成
      async handleRegenerate() {
        await this.generateEvaluation(this.currentStudent)
      },

      // 保存评价
      async handleSaveEvaluation() {
        if (!this.generatedEvaluation.trim()) {
          this.$message.warning('评价内容不能为空')
          return
        }

        // TODO: 实现保存到后端的逻辑
        this.$message.success('评价保存成功（功能待实现）')
        this.evaluationDialogVisible = false
        this.loadStudents()
      },

      // 查看详情
      handleViewDetail(student) {
        this.currentStudent = { ...student }
        this.generatedEvaluation = student.evaluation || ''
        this.evaluationDialogVisible = true
      },

      // 获取分数样式类
      getScoreClass(score) {
        if (!score && score !== 0) return ''
        if (score >= 90) return 'score-excellent'
        if (score >= 80) return 'score-good'
        if (score >= 60) return 'score-pass'
        return 'score-fail'
      },

      // 获取表现等级
      getPerformanceLevel(score) {
        if (!score && score !== 0) return '未知'
        if (score >= 90) return '优秀'
        if (score >= 80) return '良好'
        if (score >= 60) return '合格'
        return '待提升'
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
  .ai-evaluation-container {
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

