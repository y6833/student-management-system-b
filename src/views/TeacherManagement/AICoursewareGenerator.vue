<template>
  <div class="ai-courseware-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 课件内容生成</span>
      </div>

      <el-form :model="coursewareForm" label-width="120px" class="courseware-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="学科" required>
              <el-select v-model="coursewareForm.subject" placeholder="请选择学科" filterable>
                <el-option
                  v-for="item in subjectOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="年级" required>
              <el-select v-model="coursewareForm.grade" placeholder="请选择年级">
                <el-option label="一年级" value="一年级" />
                <el-option label="二年级" value="二年级" />
                <el-option label="三年级" value="三年级" />
                <el-option label="四年级" value="四年级" />
                <el-option label="五年级" value="五年级" />
                <el-option label="六年级" value="六年级" />
                <el-option label="初一" value="初一" />
                <el-option label="初二" value="初二" />
                <el-option label="初三" value="初三" />
                <el-option label="高一" value="高一" />
                <el-option label="高二" value="高二" />
                <el-option label="高三" value="高三" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="课题" required>
          <el-input
            v-model="coursewareForm.topic"
            placeholder="请输入课题名称，如：二次函数的性质"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="课时（分钟）" required>
              <el-input-number
                v-model="coursewareForm.duration"
                :min="20"
                :max="120"
                :precision="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="知识点">
          <el-tag
            v-for="(point, index) in coursewareForm.knowledgePoints"
            :key="index"
            closable
            @close="removeKnowledgePoint(index)"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ point }}
          </el-tag>
          <el-input
            v-if="knowledgePointInputVisible"
            ref="knowledgePointInput"
            v-model="knowledgePointInput"
            @keyup.enter.native="addKnowledgePoint"
            @blur="addKnowledgePoint"
            size="small"
            style="width: 200px;"
            placeholder="输入后按回车"
          />
          <el-button
            v-else
            type="text"
            size="small"
            @click="showKnowledgePointInput"
          >
            + 添加知识点
          </el-button>
        </el-form-item>

        <el-form-item label="教学目标">
          <el-tag
            v-for="(obj, index) in coursewareForm.teachingObjectives"
            :key="index"
            closable
            @close="removeTeachingObjective(index)"
            type="success"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ obj }}
          </el-tag>
          <el-input
            v-if="objectiveInputVisible"
            ref="objectiveInput"
            v-model="objectiveInput"
            @keyup.enter.native="addTeachingObjective"
            @blur="addTeachingObjective"
            size="small"
            style="width: 200px;"
            placeholder="输入后按回车"
          />
          <el-button
            v-else
            type="text"
            size="small"
            @click="showObjectiveInput"
          >
            + 添加教学目标
          </el-button>
        </el-form-item>

        <el-form-item>
          <el-button type="primary"
                     @click="handleGenerate"
                     :loading="generating"
                     size="medium">
            <i class="el-icon-magic-stick"></i> 生成课件内容
          </el-button>
          <el-button @click="resetForm" size="medium">重置</el-button>
          <el-button
            type="success"
            @click="handleSaveCourseware"
            :disabled="!generatedCourseware"
            size="medium"
          >
            <i class="el-icon-document"></i> 保存课件
          </el-button>
          <el-button
            type="info"
            @click="handleExport"
            :disabled="!generatedCourseware"
            size="medium"
          >
            <i class="el-icon-download"></i> 导出内容
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 生成的课件内容 -->
      <el-card v-if="generatedCourseware" style="margin-top: 20px;">
        <div slot="header">
          <span>生成的课件内容</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleRegenerate"
            :loading="generating"
          >
            <i class="el-icon-refresh"></i> 重新生成
          </el-button>
        </div>
        <div class="courseware-content" v-html="formatCourseware(generatedCourseware)"></div>
      </el-card>
    </el-card>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getSubjectList } from '@/api/course'
  import logger from '@/utils/logger'

  export default {
    name: 'AICoursewareGenerator',
    data() {
      return {
        generating: false,
        coursewareForm: {
          subject: '',
          grade: '',
          topic: '',
          duration: 45,
          knowledgePoints: [],
          teachingObjectives: []
        },
        subjectOptions: [],
        knowledgePointInput: '',
        knowledgePointInputVisible: false,
        objectiveInput: '',
        objectiveInputVisible: false,
        generatedCourseware: ''
      }
    },
    created() {
      this.loadSubjects()
    },
    methods: {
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

      // 添加知识点
      showKnowledgePointInput() {
        this.knowledgePointInputVisible = true
        this.$nextTick(() => {
          this.$refs.knowledgePointInput.focus()
        })
      },

      addKnowledgePoint() {
        if (this.knowledgePointInput && !this.coursewareForm.knowledgePoints.includes(this.knowledgePointInput)) {
          this.coursewareForm.knowledgePoints.push(this.knowledgePointInput)
        }
        this.knowledgePointInput = ''
        this.knowledgePointInputVisible = false
      },

      removeKnowledgePoint(index) {
        this.coursewareForm.knowledgePoints.splice(index, 1)
      },

      // 添加教学目标
      showObjectiveInput() {
        this.objectiveInputVisible = true
        this.$nextTick(() => {
          this.$refs.objectiveInput.focus()
        })
      },

      addTeachingObjective() {
        if (this.objectiveInput && !this.coursewareForm.teachingObjectives.includes(this.objectiveInput)) {
          this.coursewareForm.teachingObjectives.push(this.objectiveInput)
        }
        this.objectiveInput = ''
        this.objectiveInputVisible = false
      },

      removeTeachingObjective(index) {
        this.coursewareForm.teachingObjectives.splice(index, 1)
      },

      // 生成课件内容
      async handleGenerate() {
        if (!this.coursewareForm.subject) {
          this.$message.warning('请选择学科')
          return
        }
        if (!this.coursewareForm.grade) {
          this.$message.warning('请选择年级')
          return
        }
        if (!this.coursewareForm.topic) {
          this.$message.warning('请输入课题')
          return
        }

        this.generating = true
        try {
          const courseware = await aiUtils.generateCoursewareContent(this.coursewareForm)
          this.generatedCourseware = courseware
          this.$message.success('课件内容生成成功！')
        } catch (error) {
          logger.error('生成课件内容失败', error)
          this.$message.error('生成课件内容失败：' + (error.message || '未知错误'))
        } finally {
          this.generating = false
        }
      },

      // 重新生成
      async handleRegenerate() {
        await this.handleGenerate()
      },

      // 格式化课件显示
      formatCourseware(text) {
        if (!text) return ''
        return text.replace(/\n/g, '<br>')
      },

      // 重置表单
      resetForm() {
        this.coursewareForm = {
          subject: '',
          grade: '',
          topic: '',
          duration: 45,
          knowledgePoints: [],
          teachingObjectives: []
        }
        this.generatedCourseware = ''
      },

      // 保存课件
      async handleSaveCourseware() {
        // TODO: 实现保存到后端的逻辑
        this.$message.info('保存功能待实现，请先导出内容')
      },

      // 导出内容
      handleExport() {
        let content = 'AI 智能生成课件内容\n'
        content += `学科：${this.coursewareForm.subject || ''}\n`
        content += `年级：${this.coursewareForm.grade || ''}\n`
        content += `课题：${this.coursewareForm.topic || ''}\n`
        content += `课时：${this.coursewareForm.duration} 分钟\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`
        content += this.generatedCourseware

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI课件内容_${this.coursewareForm.subject}_${this.coursewareForm.topic}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('课件内容已导出')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-courseware-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .courseware-form {
    max-width: 1000px;
  }

  .courseware-content {
    line-height: 2;
    color: #303133;
    white-space: pre-wrap;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
  }
</style>

