<template>
  <div class="resource-management-container">
    <div class="filter-container">
      <el-form :inline="true" :model="filterForm" class="demo-form-inline">
        <el-form-item label="学科">
          <el-select v-model="filterForm.subjectId" placeholder="请选择学科" clearable>
            <el-option
              v-for="item in subjectOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"/>
          </el-select>
        </el-form-item>
        <el-form-item label="资源类型">
          <el-select v-model="filterForm.resourceType" placeholder="请选择资源类型" clearable>
            <el-option label="视频" value="video"/>
            <el-option label="文档" value="document"/>
            <el-option label="测验" value="quiz"/>
            <el-option label="链接" value="link"/>
          </el-select>
        </el-form-item>
        <el-form-item label="难度级别">
          <el-select v-model="filterForm.difficultyLevel" placeholder="请选择难度级别" clearable>
            <el-option label="简单" :value="1"/>
            <el-option label="中等" :value="2"/>
            <el-option label="困难" :value="3"/>
            <el-option label="挑战" :value="4"/>
            <el-option label="专家" :value="5"/>
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterForm.keyword" placeholder="请输入关键词"/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetForm">重置</el-button>
          <el-button type="success" @click="showAddResourceDialog">添加资源</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table :data="resourceList" border style="width: 100%">
      <el-table-column prop="title" label="资源标题" width="200"/>
      <el-table-column prop="resourceType" label="资源类型" width="100">
        <template slot-scope="scope">
          <el-tag :type="getResourceTypeTagType(scope.row.resourceType)">
            {{ getResourceTypeLabel(scope.row.resourceType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="subjectId" label="学科" width="120">
        <template slot-scope="scope">
          {{ getSubjectName(scope.row.subjectId) }}
        </template>
      </el-table-column>
      <el-table-column prop="difficultyLevel" label="难度级别" width="100">
        <template slot-scope="scope">
          <el-rate
            v-model="scope.row.difficultyLevel"
            disabled
            show-score
            text-color="#ff9900"
            score-template="{value}"/>
        </template>
      </el-table-column>
      <el-table-column prop="duration" label="时长" width="80">
        <template slot-scope="scope">
          {{ scope.row.duration }}分钟
        </template>
      </el-table-column>
      <el-table-column prop="viewCount" label="浏览次数" width="100"/>
      <el-table-column prop="rating" label="评分" width="120">
        <template slot-scope="scope">
          <el-rate
            v-model="scope.row.rating"
            disabled
            show-score
            text-color="#ff9900"
            score-template="{value}"/>
        </template>
      </el-table-column>
      <el-table-column prop="isRecommended" label="是否推荐" width="100">
        <template slot-scope="scope">
          <el-switch
            v-model="scope.row.isRecommended"
            @change="handleRecommendChange(scope.row)"
            active-color="#13ce66"
            inactive-color="#ff4949"/>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template slot-scope="scope">
          <el-switch
            v-model="scope.row.status"
            @change="handleStatusChange(scope.row)"
            active-color="#13ce66"
            inactive-color="#ff4949"
            active-text="启用"
            inactive-text="禁用"/>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250">
        <template slot-scope="scope">
          <el-button type="text" size="small" @click="viewResourceDetails(scope.row)">查看详情</el-button>
          <el-button type="text" size="small" @click="editResource(scope.row)">编辑</el-button>
          <el-button type="text" size="small" @click="manageKnowledgePoints(scope.row)">管理知识点</el-button>
          <el-button type="text" size="small" @click="viewStatistics(scope.row)">查看统计</el-button>
          <el-button type="text"
                     size="small"
                     @click="deleteResource(scope.row)"
                     class="danger-button">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"/>
    </div>

    <!-- 添加/编辑资源对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="resourceDialogVisible" width="60%">
      <el-form :model="resourceForm"
               :rules="resourceRules"
               ref="resourceForm"
               label-width="100px">
        <el-form-item label="资源标题" prop="title">
          <el-input v-model="resourceForm.title" placeholder="请输入资源标题"/>
        </el-form-item>
        <el-form-item label="资源描述" prop="description">
          <el-input type="textarea"
                    v-model="resourceForm.description"
                    :rows="4"
                    placeholder="请输入资源描述"/>
        </el-form-item>
        <el-form-item label="资源类型" prop="resourceType">
          <el-select v-model="resourceForm.resourceType" placeholder="请选择资源类型">
            <el-option label="视频" value="video"/>
            <el-option label="文档" value="document"/>
            <el-option label="测验" value="quiz"/>
            <el-option label="链接" value="link"/>
          </el-select>
        </el-form-item>
        <el-form-item label="资源URL" prop="url">
          <el-input v-model="resourceForm.url" placeholder="请输入资源URL"/>
        </el-form-item>
        <el-form-item label="学科" prop="subjectId">
          <el-select v-model="resourceForm.subjectId" placeholder="请选择学科">
            <el-option
              v-for="item in subjectOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"/>
          </el-select>
        </el-form-item>
        <el-form-item label="适用年级" prop="grade">
          <el-select v-model="resourceForm.grade" placeholder="请选择适用年级">
            <el-option label="初一" value="初一"/>
            <el-option label="初二" value="初二"/>
            <el-option label="初三" value="初三"/>
            <el-option label="高一" value="高一"/>
            <el-option label="高二" value="高二"/>
            <el-option label="高三" value="高三"/>
          </el-select>
        </el-form-item>
        <el-form-item label="难度级别" prop="difficultyLevel">
          <el-rate v-model="resourceForm.difficultyLevel" :max="5" show-score/>
        </el-form-item>
        <el-form-item label="时长(分钟)" prop="duration">
          <el-input-number v-model="resourceForm.duration" :min="1" :max="300"/>
        </el-form-item>
        <el-form-item label="作者/来源" prop="author">
          <el-input v-model="resourceForm.author" placeholder="请输入作者/来源"/>
        </el-form-item>
        <el-form-item label="是否推荐" prop="isRecommended">
          <el-switch v-model="resourceForm.isRecommended"/>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="resourceForm.status" active-text="启用" inactive-text="禁用"/>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="resourceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitResourceForm">确定</el-button>
      </div>
    </el-dialog>

    <!-- 管理知识点对话框 -->
    <el-dialog title="管理知识点" :visible.sync="knowledgeDialogVisible" width="50%">
      <div v-if="currentResource">
        <h4>资源: {{ currentResource.title }}</h4>
        <div class="knowledge-list">
          <h4>已关联知识点</h4>
          <el-table :data="relatedKnowledgePoints" border style="width: 100%">
            <el-table-column prop="name" label="知识点名称" width="180"/>
            <el-table-column prop="weight" label="关联权重" width="120">
              <template slot-scope="scope">
                <el-rate v-model="scope.row.weight" :max="5" disabled/>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template slot-scope="scope">
                <el-button type="text"
                           size="small"
                           @click="removeKnowledgePoint(scope.row)"
                           class="danger-button">移除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="add-knowledge">
          <h4>添加知识点</h4>
          <el-form :inline="true" :model="knowledgeForm" class="demo-form-inline">
            <el-form-item label="知识点">
              <el-select v-model="knowledgeForm.knowledgeId" placeholder="请选择知识点" filterable>
                <el-option
                  v-for="item in availableKnowledgePoints"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"/>
              </el-select>
            </el-form-item>
            <el-form-item label="关联权重">
              <el-rate v-model="knowledgeForm.weight" :max="5"/>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="addKnowledgePoint">添加</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-dialog>

    <!-- 资源统计对话框 -->
    <el-dialog title="资源统计数据" :visible.sync="statisticsDialogVisible" width="50%">
      <div v-if="statisticsData">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="资源标题">{{ statisticsData.title }}</el-descriptions-item>
          <el-descriptions-item label="浏览次数">{{ statisticsData.viewCount }}</el-descriptions-item>
          <el-descriptions-item label="学习人数">{{ statisticsData.learnerCount }}</el-descriptions-item>
          <el-descriptions-item label="完成人数">{{ statisticsData.completedCount }}</el-descriptions-item>
          <el-descriptions-item label="收藏人数">{{ statisticsData.favoriteCount }}</el-descriptions-item>
          <el-descriptions-item label="完成率">{{ statisticsData.completionRate.toFixed(2) }}%</el-descriptions-item>
          <el-descriptions-item label="评分">
            <el-rate v-model="statisticsData.rating" disabled show-score/>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script>
  import {
    getLearningResources,
    addLearningResource,
    updateLearningResource,
    deleteLearningResource,
    getResourceKnowledgePoints,
    addResourceKnowledge,
    deleteResourceKnowledge,
    getResourceStatistics
  } from '@/api/learningResource'
  import { getCourseList } from '@/api/course'
  import { getKnowledgePointList } from '@/api/knowledgePoint'
  import logger from '@/utils/logger'

  export default {
    name: 'ResourceManagement',
    data() {
      return {
        filterForm: {
          subjectId: '',
          resourceType: '',
          difficultyLevel: '',
          keyword: ''
        },
        subjectOptions: [],
        resourceList: [],
        pagination: {
          currentPage: 1,
          pageSize: 10,
          total: 0
        },
        resourceDialogVisible: false,
        dialogTitle: '添加学习资源',
        resourceForm: {
          id: '',
          title: '',
          description: '',
          resourceType: '',
          url: '',
          subjectId: '',
          grade: '',
          difficultyLevel: 3,
          duration: 30,
          author: '',
          isRecommended: false,
          status: true
        },
        resourceRules: {
          title: [{ required: true, message: '请输入资源标题', trigger: 'blur' }],
          resourceType: [{ required: true, message: '请选择资源类型', trigger: 'change' }],
          url: [{ required: true, message: '请输入资源URL', trigger: 'blur' }],
          subjectId: [{ required: true, message: '请选择学科', trigger: 'change' }]
        },
        knowledgeDialogVisible: false,
        currentResource: null,
        relatedKnowledgePoints: [],
        availableKnowledgePoints: [],
        knowledgeForm: {
          resourceId: '',
          knowledgeId: '',
          weight: 3
        },
        statisticsDialogVisible: false,
        statisticsData: null
      }
    },
    created() {
      this.fetchSubjectOptions()
      this.fetchResourceList()
    },
    methods: {
      async fetchSubjectOptions() {
        try {
          const response = await getCourseList()
          this.subjectOptions = response.data
        } catch (error) {
          logger.error('获取学科列表失败', error)
          this.$message.error('获取学科列表失败')
        }
      },
      async fetchResourceList() {
        try {
          const { subjectId, resourceType, difficultyLevel, keyword } = this.filterForm
          const response = await getLearningResources(subjectId, resourceType, difficultyLevel, keyword)
          this.resourceList = response.data
          this.pagination.total = this.resourceList.length
        } catch (error) {
          logger.error('获取学习资源列表失败', error)
          this.$message.error('获取学习资源列表失败')
        }
      },
      handleQuery() {
        this.pagination.currentPage = 1
        this.fetchResourceList()
      },
      resetForm() {
        this.filterForm = {
          subjectId: '',
          resourceType: '',
          difficultyLevel: '',
          keyword: ''
        }
        this.handleQuery()
      },
      handleSizeChange(val) {
        this.pagination.pageSize = val
        this.fetchResourceList()
      },
      handleCurrentChange(val) {
        this.pagination.currentPage = val
        this.fetchResourceList()
      },
      showAddResourceDialog() {
        this.dialogTitle = '添加学习资源'
        this.resourceForm = {
          id: '',
          title: '',
          description: '',
          resourceType: '',
          url: '',
          subjectId: '',
          grade: '',
          difficultyLevel: 3,
          duration: 30,
          author: '',
          isRecommended: false,
          status: true
        }
        this.resourceDialogVisible = true
      },
      editResource(resource) {
        this.dialogTitle = '编辑学习资源'
        this.resourceForm = { ...resource }
        this.resourceDialogVisible = true
      },
      async submitResourceForm() {
        this.$refs.resourceForm.validate(async (valid) => {
          if (valid) {
            try {
              if (this.resourceForm.id) {
                // 更新资源
                await updateLearningResource(this.resourceForm)
                this.$message.success('更新学习资源成功')
              } else {
                // 添加资源
                await addLearningResource(this.resourceForm)
                this.$message.success('添加学习资源成功')
              }
              this.resourceDialogVisible = false
              this.fetchResourceList()
            } catch (error) {
              logger.error('保存学习资源失败', error)
              this.$message.error('保存学习资源失败')
            }
          }
        })
      },
      async deleteResource(resource) {
        try {
          await this.$confirm('此操作将永久删除该资源, 是否继续?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          })

          await deleteLearningResource(resource.id)
          this.$message.success('删除学习资源成功')
          this.fetchResourceList()
        } catch (error) {
          if (error !== 'cancel') {
            logger.error('删除学习资源失败', error)
            this.$message.error('删除学习资源失败')
          }
        }
      },
      async handleRecommendChange(resource) {
        try {
          await updateLearningResource({
            id: resource.id,
            isRecommended: resource.isRecommended
          })
          this.$message.success(`${resource.isRecommended ? '推荐' : '取消推荐'}资源成功`)
        } catch (error) {
          logger.error('更新资源推荐状态失败', error)
          this.$message.error('更新资源推荐状态失败')
          // 回滚状态
          resource.isRecommended = !resource.isRecommended
        }
      },
      async handleStatusChange(resource) {
        try {
          await updateLearningResource({
            id: resource.id,
            status: resource.status
          })
          this.$message.success(`${resource.status ? '启用' : '禁用'}资源成功`)
        } catch (error) {
          logger.error('更新资源状态失败', error)
          this.$message.error('更新资源状态失败')
          // 回滚状态
          resource.status = !resource.status
        }
      },
      async manageKnowledgePoints(resource) {
        this.currentResource = resource
        this.knowledgeForm.resourceId = resource.id
        this.knowledgeDialogVisible = true

        try {
          // 获取已关联的知识点
          const response = await getResourceKnowledgePoints(resource.id)
          this.relatedKnowledgePoints = response.data

          // 获取所有知识点
          const knowledgeResponse = await getKnowledgePointList()
          const allKnowledgePoints = knowledgeResponse.data

          // 过滤出未关联的知识点
          const relatedIds = this.relatedKnowledgePoints.map(kp => kp.id)
          this.availableKnowledgePoints = allKnowledgePoints.filter(kp => !relatedIds.includes(kp.id))
        } catch (error) {
          logger.error('获取知识点数据失败', error)
          this.$message.error('获取知识点数据失败')
        }
      },
      async addKnowledgePoint() {
        if (!this.knowledgeForm.knowledgeId) {
          this.$message.warning('请选择知识点')
          return
        }

        try {
          await addResourceKnowledge({
            resourceId: this.knowledgeForm.resourceId,
            knowledgeId: this.knowledgeForm.knowledgeId,
            weight: this.knowledgeForm.weight
          })

          this.$message.success('添加知识点关联成功')

          // 刷新知识点列表
          const response = await getResourceKnowledgePoints(this.currentResource.id)
          this.relatedKnowledgePoints = response.data

          // 更新可用知识点列表
          const relatedIds = this.relatedKnowledgePoints.map(kp => kp.id)
          this.availableKnowledgePoints = this.availableKnowledgePoints.filter(kp => !relatedIds.includes(kp.id))

          // 重置表单
          this.knowledgeForm.knowledgeId = ''
          this.knowledgeForm.weight = 3
        } catch (error) {
          logger.error('添加知识点关联失败', error)
          this.$message.error('添加知识点关联失败')
        }
      },
      async removeKnowledgePoint(knowledgePoint) {
        try {
          await deleteResourceKnowledge(knowledgePoint.relationId)

          this.$message.success('移除知识点关联成功')

          // 刷新知识点列表
          const response = await getResourceKnowledgePoints(this.currentResource.id)
          this.relatedKnowledgePoints = response.data

          // 更新可用知识点列表
          this.availableKnowledgePoints.push({
            id: knowledgePoint.id,
            name: knowledgePoint.name
          })
        } catch (error) {
          logger.error('移除知识点关联失败', error)
          this.$message.error('移除知识点关联失败')
        }
      },
      async viewStatistics(resource) {
        try {
          const response = await getResourceStatistics(resource.id)
          this.statisticsData = response.data
          this.statisticsDialogVisible = true
        } catch (error) {
          logger.error('获取资源统计数据失败', error)
          this.$message.error('获取资源统计数据失败')
        }
      },
      viewResourceDetails(resource) {
        // 在新窗口打开资源
        window.open(resource.url, '_blank')
      },
      getSubjectName(subjectId) {
        const subject = this.subjectOptions.find(s => s.id === subjectId)
        return subject ? subject.name : subjectId
      },
      getResourceTypeLabel(type) {
        switch (type) {
        case 'video': return '视频'
        case 'document': return '文档'
        case 'quiz': return '测验'
        case 'link': return '链接'
        default: return type
        }
      },
      getResourceTypeTagType(type) {
        switch (type) {
        case 'video': return 'success'
        case 'document': return 'primary'
        case 'quiz': return 'warning'
        case 'link': return 'info'
        default: return ''
        }
      }
    }
  }
</script>

<style scoped>
.resource-management-container {
  padding: 20px;
}

.filter-container {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.danger-button {
  color: #F56C6C;
}

.knowledge-list {
  margin-bottom: 20px;
}

.add-knowledge {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #EBEEF5;
}
</style>
