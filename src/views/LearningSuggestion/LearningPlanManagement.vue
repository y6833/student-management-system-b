<template>
  <div class="learning-plan-management-container">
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
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" clearable>
            <el-option label="草稿" value="draft"/>
            <el-option label="进行中" value="active"/>
            <el-option label="已完成" value="completed"/>
            <el-option label="已取消" value="cancelled"/>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
          <el-button type="success" @click="showCreatePlanDialog">创建学习计划</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table :data="planList" border style="width: 100%">
      <el-table-column prop="title" label="计划标题" width="200"/>
      <el-table-column prop="startDate" label="开始日期" width="120">
        <template slot-scope="scope">
          {{ formatDate(scope.row.startDate) }}
        </template>
      </el-table-column>
      <el-table-column prop="endDate" label="结束日期" width="120">
        <template slot-scope="scope">
          {{ formatDate(scope.row.endDate) }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template slot-scope="scope">
          <el-tag :type="getStatusTagType(scope.row.status)">
            {{ getStatusLabel(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="completionRate" label="完成率" width="180">
        <template slot-scope="scope">
          <el-progress :percentage="scope.row.completionRate" :format="percentageFormat"/>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250">
        <template slot-scope="scope">
          <el-button type="text" size="small" @click="viewPlanDetails(scope.row)">查看详情</el-button>
          <el-button type="text"
                     size="small"
                     @click="editPlan(scope.row)"
                     v-if="scope.row.status !== 'completed' && scope.row.status !== 'cancelled'">编辑</el-button>
          <el-button type="text"
                     size="small"
                     @click="updatePlanStatus(scope.row.id, 'completed')"
                     v-if="scope.row.status === 'active'">标记完成</el-button>
          <el-button type="text"
                     size="small"
                     @click="updatePlanStatus(scope.row.id, 'cancelled')"
                     v-if="scope.row.status !== 'completed' && scope.row.status !== 'cancelled'">取消</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 创建学习计划对话框 -->
    <el-dialog title="创建学习计划" :visible.sync="createPlanDialogVisible" width="50%">
      <el-form :model="planForm"
               :rules="planRules"
               ref="planForm"
               label-width="100px">
        <el-form-item label="计划标题" prop="title">
          <el-input v-model="planForm.title" placeholder="请输入计划标题"/>
        </el-form-item>
        <el-form-item label="学科" prop="subjectIds">
          <el-select v-model="planForm.subjectIds" multiple placeholder="请选择学科">
            <el-option
              v-for="item in subjectOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"/>
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围" prop="dateRange">
          <el-date-picker
            v-model="planForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"/>
        </el-form-item>
        <el-form-item label="计划描述" prop="description">
          <el-input type="textarea"
                    v-model="planForm.description"
                    :rows="4"
                    placeholder="请输入计划描述"/>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="createPlanDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createPlan">创建</el-button>
      </div>
    </el-dialog>

    <!-- 计划详情对话框 -->
    <el-dialog title="学习计划详情" :visible.sync="planDetailsDialogVisible" width="70%">
      <div v-if="currentPlanDetails">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="计划标题">{{ currentPlanDetails.plan.title }}</el-descriptions-item>
          <el-descriptions-item label="开始日期">{{ formatDate(currentPlanDetails.plan.startDate) }}</el-descriptions-item>
          <el-descriptions-item label="结束日期">{{ formatDate(currentPlanDetails.plan.endDate) }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(currentPlanDetails.plan.status)">
              {{ getStatusLabel(currentPlanDetails.plan.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="完成率">
            <el-progress :percentage="currentPlanDetails.plan.completionRate" :format="percentageFormat"/>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDateTime(currentPlanDetails.plan.createTime) }}</el-descriptions-item>
        </el-descriptions>

        <div class="plan-description" v-if="currentPlanDetails.plan.description">
          <h4>计划描述</h4>
          <p>{{ currentPlanDetails.plan.description }}</p>
        </div>

        <div class="plan-items-header">
          <h4>计划项目列表</h4>
          <el-button size="small"
                     type="primary"
                     @click="showAddItemDialog"
                     v-if="currentPlanDetails.plan.status !== 'completed' && currentPlanDetails.plan.status !== 'cancelled'">添加项目</el-button>
        </div>

        <el-table :data="currentPlanDetails.items" border style="width: 100%">
          <el-table-column prop="title" label="项目标题" width="200"/>
          <el-table-column prop="scheduledDate" label="计划日期" width="120">
            <template slot-scope="scope">
              {{ formatDate(scope.row.scheduledDate) }}
            </template>
          </el-table-column>
          <el-table-column prop="duration" label="预计时长" width="100">
            <template slot-scope="scope">
              {{ scope.row.duration }} 分钟
            </template>
          </el-table-column>
          <el-table-column prop="priority" label="优先级" width="80">
            <template slot-scope="scope">
              <el-tag :type="getPriorityTagType(scope.row.priority)">
                {{ getPriorityLabel(scope.row.priority) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template slot-scope="scope">
              <el-tag :type="getItemStatusTagType(scope.row.status)">
                {{ getItemStatusLabel(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template slot-scope="scope">
              <el-button type="text"
                         size="small"
                         @click="completeItem(scope.row)"
                         v-if="scope.row.status === 'pending' || scope.row.status === 'in_progress'">完成</el-button>
              <el-button type="text"
                         size="small"
                         @click="editItem(scope.row)"
                         v-if="scope.row.status !== 'completed' && scope.row.status !== 'skipped'">编辑</el-button>
              <el-button type="text"
                         size="small"
                         @click="skipItem(scope.row.id)"
                         v-if="scope.row.status === 'pending' || scope.row.status === 'in_progress'">跳过</el-button>
              <el-button type="text"
                         size="small"
                         @click="deleteItem(scope.row.id)"
                         v-if="scope.row.status !== 'completed'">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>

    <!-- 添加计划项目对话框 -->
    <el-dialog title="添加计划项目" :visible.sync="addItemDialogVisible" width="50%">
      <el-form :model="itemForm"
               :rules="itemRules"
               ref="itemForm"
               label-width="100px">
        <el-form-item label="项目标题" prop="title">
          <el-input v-model="itemForm.title" placeholder="请输入项目标题"/>
        </el-form-item>
        <el-form-item label="计划日期" prop="scheduledDate">
          <el-date-picker
            v-model="itemForm.scheduledDate"
            type="date"
            placeholder="选择日期"
            value-format="yyyy-MM-dd"/>
        </el-form-item>
        <el-form-item label="预计时长" prop="duration">
          <el-input-number v-model="itemForm.duration"
                           :min="5"
                           :max="240"
                           :step="5"
                           label="预计时长(分钟)"/>
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-rate v-model="itemForm.priority"
                   :max="5"
                   :texts="['极低', '低', '中', '高', '极高']"
                   show-text/>
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <el-input type="textarea"
                    v-model="itemForm.description"
                    :rows="3"
                    placeholder="请输入项目描述"/>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addItemDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="addItem">添加</el-button>
      </div>
    </el-dialog>

    <!-- 完成项目对话框 -->
    <el-dialog title="完成学习计划项目" :visible.sync="completeItemDialogVisible" width="40%">
      <el-form :model="completeForm" ref="completeForm" label-width="100px">
        <el-form-item label="反馈" prop="feedback">
          <el-input type="textarea"
                    v-model="completeForm.feedback"
                    :rows="4"
                    placeholder="请输入完成反馈"/>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="completeItemDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmCompleteItem">确认完成</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
  import { getStudentList } from '@/api/student'
  import { getCourseList } from '@/api/course'
  import logger from '@/utils/logger'
  import {
    getStudentLearningPlans,
    getLearningPlanDetails,
    createLearningPlan,
    updateLearningPlanStatus,
    addLearningPlanItem,
    updateLearningPlanItem,
    deleteLearningPlanItem,
    completeLearningPlanItem
  } from '@/api/learningSuggestion'

  export default {
    name: 'LearningPlanManagement',
    data() {
      return {
        filterForm: {
          studentId: '',
          status: ''
        },
        studentOptions: [],
        subjectOptions: [],
        planList: [],
        createPlanDialogVisible: false,
        planDetailsDialogVisible: false,
        addItemDialogVisible: false,
        completeItemDialogVisible: false,
        currentPlanDetails: null,
        currentItemId: '',
        planForm: {
          title: '',
          subjectIds: [],
          dateRange: [],
          description: ''
        },
        planRules: {
          title: [{ required: true, message: '请输入计划标题', trigger: 'blur' }],
          subjectIds: [{ required: true, message: '请选择学科', trigger: 'change' }],
          dateRange: [{ required: true, message: '请选择日期范围', trigger: 'change' }]
        },
        itemForm: {
          planId: '',
          title: '',
          scheduledDate: '',
          duration: 30,
          priority: 3,
          description: ''
        },
        itemRules: {
          title: [{ required: true, message: '请输入项目标题', trigger: 'blur' }],
          scheduledDate: [{ required: true, message: '请选择计划日期', trigger: 'change' }]
        },
        completeForm: {
          id: '',
          feedback: ''
        }
      }
    },
    created() {
      this.fetchStudentList()
      this.fetchSubjectList()
    },
    methods: {
      async fetchStudentList() {
        try {
          const response = await getStudentList()
          this.studentOptions = response.data || []
          if (this.studentOptions.length > 0) {
            this.filterForm.studentId = this.studentOptions[0].id
            this.handleQuery()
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
        } catch (error) {
          logger.error('获取学科列表失败', error)
          this.$message.error('获取学科列表失败')
        }
      },
      async handleQuery() {
        if (!this.filterForm.studentId) {
          this.$message.warning('请选择学生')
          return
        }

        try {
          const response = await getStudentLearningPlans(this.filterForm.studentId, this.filterForm.status)
          this.planList = response.data
        } catch (error) {
          logger.error('获取学习计划列表失败', error)
          this.$message.error('获取学习计划列表失败')
        }
      },
      resetForm() {
        this.filterForm = {
          studentId: this.studentOptions.length > 0 ? this.studentOptions[0].id : '',
          status: ''
        }
        this.handleQuery()
      },
      showCreatePlanDialog() {
        this.planForm = {
          title: '',
          subjectIds: [],
          dateRange: [],
          description: ''
        }
        this.createPlanDialogVisible = true
      },
      async createPlan() {
        this.$refs.planForm.validate(async (valid) => {
          if (valid) {
            try {
              const { title, subjectIds, dateRange, description } = this.planForm
              const startDate = dateRange[0]
              const endDate = dateRange[1]

              await createLearningPlan(
                this.filterForm.studentId,
                subjectIds.join(','),
                startDate,
                endDate,
                title,
                description
              )

              this.$message.success('创建学习计划成功')
              this.createPlanDialogVisible = false
              this.handleQuery()
            } catch (error) {
              logger.error('创建学习计划失败', error)
              this.$message.error('创建学习计划失败')
            }
          }
        })
      },
      async viewPlanDetails(plan) {
        try {
          const response = await getLearningPlanDetails(plan.id)
          this.currentPlanDetails = response.data
          this.planDetailsDialogVisible = true
        } catch (error) {
          logger.error('获取学习计划详情失败', error)
          this.$message.error('获取学习计划详情失败')
        }
      },
      editPlan(plan) {
        this.$message.info('编辑计划功能待实现')
      },
      async updatePlanStatus(planId, status) {
        try {
          await updateLearningPlanStatus(planId, status)
          this.$message.success('更新计划状态成功')
          this.handleQuery()

          // 如果当前正在查看该计划的详情，则刷新详情
          if (this.currentPlanDetails && this.currentPlanDetails.plan.id === planId) {
            this.viewPlanDetails({ id: planId })
          }
        } catch (error) {
          logger.error('更新计划状态失败', error)
          this.$message.error('更新计划状态失败')
        }
      },
      showAddItemDialog() {
        this.itemForm = {
          planId: this.currentPlanDetails.plan.id,
          title: '',
          scheduledDate: '',
          duration: 30,
          priority: 3,
          description: ''
        }
        this.addItemDialogVisible = true
      },
      async addItem() {
        this.$refs.itemForm.validate(async (valid) => {
          if (valid) {
            try {
              await addLearningPlanItem(this.itemForm)
              this.$message.success('添加计划项目成功')
              this.addItemDialogVisible = false

              // 刷新计划详情
              this.viewPlanDetails({ id: this.currentPlanDetails.plan.id })
            } catch (error) {
              logger.error('添加计划项目失败', error)
              this.$message.error('添加计划项目失败')
            }
          }
        })
      },
      editItem(item) {
        this.$message.info('编辑项目功能待实现')
      },
      async skipItem(itemId) {
        try {
          // 这里简化处理，实际应该调用更新项目状态的API
          await updateLearningPlanItem({
            id: itemId,
            status: 'skipped'
          })
          this.$message.success('跳过项目成功')

          // 刷新计划详情
          this.viewPlanDetails({ id: this.currentPlanDetails.plan.id })
        } catch (error) {
          logger.error('跳过项目失败', error)
          this.$message.error('跳过项目失败')
        }
      },
      async deleteItem(itemId) {
        try {
          await deleteLearningPlanItem(itemId)
          this.$message.success('删除项目成功')

          // 刷新计划详情
          this.viewPlanDetails({ id: this.currentPlanDetails.plan.id })
        } catch (error) {
          logger.error('删除项目失败', error)
          this.$message.error('删除项目失败')
        }
      },
      completeItem(item) {
        this.completeForm = {
          id: item.id,
          feedback: ''
        }
        this.completeItemDialogVisible = true
      },
      async confirmCompleteItem() {
        try {
          const { id, feedback } = this.completeForm
          await completeLearningPlanItem(id, feedback)
          this.$message.success('完成项目成功')
          this.completeItemDialogVisible = false

          // 刷新计划详情
          this.viewPlanDetails({ id: this.currentPlanDetails.plan.id })
        } catch (error) {
          logger.error('完成项目失败', error)
          this.$message.error('完成项目失败')
        }
      },
      formatDate(date) {
        if (!date) return ''
        if (typeof date === 'string') return date.split(' ')[0]
        return new Date(date).toLocaleDateString()
      },
      formatDateTime(datetime) {
        if (!datetime) return ''
        if (typeof datetime === 'string') return datetime
        return new Date(datetime).toLocaleString()
      },
      percentageFormat(percentage) {
        return percentage + '%'
      },
      getStatusTagType(status) {
        switch (status) {
        case 'draft': return 'info'
        case 'active': return 'primary'
        case 'completed': return 'success'
        case 'cancelled': return 'danger'
        default: return 'info'
        }
      },
      getStatusLabel(status) {
        switch (status) {
        case 'draft': return '草稿'
        case 'active': return '进行中'
        case 'completed': return '已完成'
        case 'cancelled': return '已取消'
        default: return '未知'
        }
      },
      getItemStatusTagType(status) {
        switch (status) {
        case 'pending': return 'info'
        case 'in_progress': return 'warning'
        case 'completed': return 'success'
        case 'skipped': return 'danger'
        default: return 'info'
        }
      },
      getItemStatusLabel(status) {
        switch (status) {
        case 'pending': return '待完成'
        case 'in_progress': return '进行中'
        case 'completed': return '已完成'
        case 'skipped': return '已跳过'
        default: return '未知'
        }
      },
      getPriorityTagType(priority) {
        switch (priority) {
        case 5: return 'danger'
        case 4: return 'warning'
        case 3: return 'primary'
        case 2: return 'success'
        default: return 'info'
        }
      },
      getPriorityLabel(priority) {
        switch (priority) {
        case 5: return '极高'
        case 4: return '高'
        case 3: return '中'
        case 2: return '低'
        case 1: return '极低'
        default: return '未知'
        }
      }
    }
  }
</script>

<style scoped>
.learning-plan-management-container {
  padding: 20px;
}

.filter-container {
  margin-bottom: 20px;
}

.plan-description {
  margin: 20px 0;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.plan-items-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 20px 0 10px;
}
</style>
