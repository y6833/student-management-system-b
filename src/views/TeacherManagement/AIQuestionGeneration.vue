<template>
  <div class="ai-question-container">
    <el-card>
      <div slot="header" class="card-header">
        <span>AI 智能出题系统</span>
      </div>

      <el-form :model="questionForm" label-width="120px" class="question-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="学科" required>
              <el-select v-model="questionForm.subject" placeholder="请选择学科" filterable>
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
            <el-form-item label="年级">
              <el-select v-model="questionForm.grade" placeholder="请选择年级">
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

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="题型" required>
              <el-select v-model="questionForm.questionType" placeholder="请选择题型">
                <el-option label="选择题" value="选择题" />
                <el-option label="填空题" value="填空题" />
                <el-option label="判断题" value="判断题" />
                <el-option label="简答题" value="简答题" />
                <el-option label="计算题" value="计算题" />
                <el-option label="编程题" value="编程题" />
                <el-option label="论述题" value="论述题" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="难度" required>
              <el-select v-model="questionForm.difficulty" placeholder="请选择难度">
                <el-option label="简单" value="简单" />
                <el-option label="中等" value="中等" />
                <el-option label="困难" value="困难" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="知识点">
          <el-input
            v-model="questionForm.knowledgePoint"
            placeholder="请输入知识点，如：函数、几何、化学反应等"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="题目数量" required>
              <el-input-number
                v-model="questionForm.count"
                :min="1"
                :max="20"
                :precision="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预计完成时间">
              <el-input-number
                v-model="questionForm.timeLimit"
                :min="0"
                :precision="0"
                placeholder="分钟"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="额外要求">
          <el-input
            v-model="questionForm.additionalRequirements"
            type="textarea"
            :rows="3"
            placeholder="可填写特殊要求，如：结合生活实际、注重应用能力、考察创新思维等"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary"
                     @click="handleGenerate"
                     :loading="generating"
                     size="medium">
            <i class="el-icon-magic-stick"></i> 生成题目
          </el-button>
          <el-button @click="resetForm" size="medium">重置</el-button>
          <el-button
            type="success"
            @click="handleSaveQuestions"
            :disabled="generatedQuestions.length === 0"
            size="medium"
          >
            <i class="el-icon-document"></i> 保存题目
          </el-button>
          <el-button
            type="info"
            @click="handleExport"
            :disabled="generatedQuestions.length === 0"
            size="medium"
          >
            <i class="el-icon-download"></i> 导出题目
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 生成的题目 -->
      <el-card v-if="generatedQuestions.length > 0" style="margin-top: 20px;">
        <div slot="header">
          <span>生成的题目（共 {{ generatedQuestions.length }} 道）</span>
          <el-button
            type="text"
            style="float: right;"
            @click="handleClearQuestions"
          >
            清空
          </el-button>
        </div>
        <div class="questions-list">
          <div
            v-for="(question, index) in generatedQuestions"
            :key="index"
            class="question-item"
          >
            <div class="question-header">
              <span class="question-number">第 {{ index + 1 }} 题</span>
              <el-button
                type="text"
                size="small"
                @click="handleEditQuestion(index)"
              >
                <i class="el-icon-edit"></i> 编辑
              </el-button>
              <el-button
                type="text"
                size="small"
                @click="handleDeleteQuestion(index)"
              >
                <i class="el-icon-delete"></i> 删除
              </el-button>
            </div>
            <div class="question-content" v-html="formatQuestion(question)"></div>
          </div>
        </div>
      </el-card>
    </el-card>

    <!-- 编辑题目对话框 -->
    <el-dialog
      title="编辑题目"
      :visible.sync="editDialogVisible"
      width="800px"
    >
      <el-input
        v-model="editingQuestion"
        type="textarea"
        :rows="15"
      />
      <div slot="footer">
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveEdit">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
  import aiUtils from '@/utils/aiUtils'
  import { getSubjectList } from '@/api/course'
  import logger from '@/utils/logger'

  export default {
    name: 'AIQuestionGeneration',
    data() {
      return {
        generating: false,
        questionForm: {
          subject: '',
          grade: '',
          questionType: '选择题',
          difficulty: '中等',
          knowledgePoint: '',
          count: 5,
          timeLimit: 0,
          additionalRequirements: ''
        },
        subjectOptions: [],
        generatedQuestions: [],
        editDialogVisible: false,
        editingQuestion: '',
        editingIndex: -1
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

      // 生成题目
      async handleGenerate() {
        if (!this.questionForm.subject) {
          this.$message.warning('请选择学科')
          return
        }
        if (!this.questionForm.questionType) {
          this.$message.warning('请选择题型')
          return
        }
        if (!this.questionForm.difficulty) {
          this.$message.warning('请选择难度')
          return
        }

        this.generating = true
        try {
          const questionsText = await aiUtils.generateQuestions(this.questionForm)
          this.parseQuestions(questionsText)
          this.$message.success('题目生成成功！')
        } catch (error) {
          logger.error('生成题目失败', error)
          this.$message.error('生成题目失败：' + (error.message || '未知错误'))
        } finally {
          this.generating = false
        }
      },

      // 解析题目文本
      parseQuestions(text) {
        // 简单的题目解析逻辑
        // 根据实际AI返回的格式进行调整
        const lines = text.split('\n').filter(line => line.trim())
        const questions = []
        let currentQuestion = ''

        for (const line of lines) {
          // 检查是否是新的题目（通常以数字开头）
          const numberMatch = line.match(/^(\d+)[.、]/)
          if (numberMatch && currentQuestion) {
            questions.push(currentQuestion.trim())
            currentQuestion = line
          } else {
            currentQuestion += '\n' + line
          }
        }

        // 添加最后一题
        if (currentQuestion.trim()) {
          questions.push(currentQuestion.trim())
        }

        // 如果解析失败，直接将整个文本作为一道题目
        if (questions.length === 0 && text.trim()) {
          questions.push(text.trim())
        }

        this.generatedQuestions = questions.map((q, index) => ({
          id: Date.now() + index,
          content: q,
          original: q
        }))
      },

      // 格式化题目显示
      formatQuestion(question) {
        return question.content.replace(/\n/g, '<br>')
      },

      // 重置表单
      resetForm() {
        this.questionForm = {
          subject: '',
          grade: '',
          questionType: '选择题',
          difficulty: '中等',
          knowledgePoint: '',
          count: 5,
          timeLimit: 0,
          additionalRequirements: ''
        }
        this.generatedQuestions = []
      },

      // 编辑题目
      handleEditQuestion(index) {
        this.editingIndex = index
        this.editingQuestion = this.generatedQuestions[index].content
        this.editDialogVisible = true
      },

      // 保存编辑
      handleSaveEdit() {
        if (this.editingIndex >= 0) {
          this.$set(this.generatedQuestions[this.editingIndex], 'content', this.editingQuestion)
          this.editDialogVisible = false
          this.$message.success('题目已更新')
        }
      },

      // 删除题目
      handleDeleteQuestion(index) {
        this.$confirm('确定要删除这道题目吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.generatedQuestions.splice(index, 1)
          this.$message.success('题目已删除')
        }).catch(() => {})
      },

      // 清空题目
      handleClearQuestions() {
        this.$confirm('确定要清空所有生成的题目吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.generatedQuestions = []
          this.$message.success('已清空')
        }).catch(() => {})
      },

      // 保存题目
      async handleSaveQuestions() {
        // TODO: 实现保存到后端的逻辑
        this.$message.info('保存功能待实现，请先导出题目')
      },

      // 导出题目
      handleExport() {
        let content = 'AI 智能生成题目\n'
        content += `学科：${this.questionForm.subject || ''}\n`
        content += `题型：${this.questionForm.questionType || ''}\n`
        content += `难度：${this.questionForm.difficulty || ''}\n`
        content += `生成时间：${new Date().toLocaleString('zh-CN')}\n`
        content += `\n${'='.repeat(50)}\n\n`

        this.generatedQuestions.forEach((question, index) => {
          content += `第 ${index + 1} 题\n`
          content += question.content
          content += `\n\n${'='.repeat(50)}\n\n`
        })

        // 创建下载链接
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `AI生成题目_${this.questionForm.subject}_${Date.now()}.txt`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.$message.success('题目已导出')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .ai-question-container {
    padding: 20px;
  }

  .card-header {
    font-size: 18px;
    font-weight: 500;
  }

  .question-form {
    max-width: 1000px;
  }

  .questions-list {
    .question-item {
      margin-bottom: 30px;
      padding: 20px;
      background: #f9f9f9;
      border-radius: 8px;
      border-left: 4px solid #409eff;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .question-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid #e4e7ed;
    }

    .question-number {
      font-weight: bold;
      font-size: 16px;
      color: #409eff;
    }

    .question-content {
      line-height: 1.8;
      color: #303133;
      white-space: pre-wrap;
    }
  }
</style>

