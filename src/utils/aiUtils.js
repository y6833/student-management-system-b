import SparkApi from './sparkApi'
import logger from './logger'

/**
 * AI工具类 - 用于调用AI API生成内容
 */
class AIUtils {
  constructor() {
    this.sparkApi = null
    this.initSparkApi()
  }

  // 初始化Spark API
  initSparkApi() {
    const APPID = process.env.VUE_APP_SPARK_APPID || ''
    const API_KEY = process.env.VUE_APP_SPARK_API_KEY || ''
    const API_SECRET = process.env.VUE_APP_SPARK_API_SECRET || ''

    if (APPID && API_KEY && API_SECRET) {
      this.sparkApi = new SparkApi(APPID, API_KEY, API_SECRET)
    } else {
      logger.warn('讯飞星火API配置不完整')
    }
  }

  /**
   * 调用AI生成内容（通用方法）
   * @param {string} prompt - 提示词
   * @param {object} options - 选项
   * @returns {Promise<string>} - 生成的文本
   */
  async generateText(prompt, options = {}) {
    return new Promise((resolve, reject) => {
      if (!this.sparkApi) {
        reject(new Error('AI服务未配置'))
        return
      }

      let generatedText = ''
      let isResolved = false

      // 设置超时
      const timeout = setTimeout(() => {
        if (!isResolved) {
          isResolved = true
          reject(new Error('AI生成超时'))
        }
      }, options.timeout || 30000)

      // 消息处理回调
      const handleMessage = (data) => {
        if (data.header.code !== 0) {
          clearTimeout(timeout)
          if (!isResolved) {
            isResolved = true
            reject(new Error(data.header.message || 'AI生成失败'))
          }
          return
        }

        const text = data.payload?.choices?.text?.[0]?.content
        if (text) {
          generatedText += text
        }

        // 如果是最后一条消息
        if (data.header.status === 2) {
          clearTimeout(timeout)
          if (!isResolved) {
            isResolved = true
            resolve(generatedText)
          }
        }
      }

      // 错误处理回调
      const handleError = (error) => {
        clearTimeout(timeout)
        if (!isResolved) {
          isResolved = true
          reject(error)
        }
      }

      // 关闭回调
      const handleClose = () => {
        if (!isResolved && generatedText) {
          clearTimeout(timeout)
          isResolved = true
          resolve(generatedText)
        }
      }

      // 建立连接并发送消息
      try {
        this.sparkApi.createConnection(handleMessage, handleError, handleClose, () => {})

        // 等待连接建立
        const waitForConnection = (attempts = 0) => {
          if (attempts > 50) { // 最多等待5秒
            clearTimeout(timeout)
            if (!isResolved) {
              isResolved = true
              reject(new Error('连接AI服务超时'))
            }
            return
          }

          if (this.sparkApi.isConnected()) {
            this.sparkApi.sendMessage(prompt)
          } else {
            setTimeout(() => waitForConnection(attempts + 1), 100)
          }
        }

        waitForConnection()
      } catch (error) {
        clearTimeout(timeout)
        if (!isResolved) {
          isResolved = true
          reject(error)
        }
      }
    })
  }

  /**
   * 生成学生评语
   * @param {object} studentData - 学生数据
   * @returns {Promise<string>}
   */
  async generateStudentComment(studentData) {
    const prompt = `请为以下学生生成一份详细、客观、鼓励性的评语。

学生信息：
- 姓名：${studentData.name || '未知'}
- 年级：${studentData.grade || '未知'}
- 班级：${studentData.className || '未知'}

${studentData.scores ? `成绩信息：
${JSON.stringify(studentData.scores, null, 2)}
` : ''}

${studentData.performance ? `表现情况：
${studentData.performance}
` : ''}

${studentData.strengths ? `优点：
${studentData.strengths}
` : ''}

${studentData.weaknesses ? `需要改进的地方：
${studentData.weaknesses}
` : ''}

请生成一份200-300字的评语，要求：
1. 肯定学生的优点和进步
2. 客观指出需要改进的地方
3. 给出具体的建议和鼓励
4. 语言温和、积极向上
5. 格式为段落形式，不要使用列表`

    return this.generateText(prompt)
  }

  /**
   * 生成题目
   * @param {object} questionParams - 题目参数
   * @returns {Promise<string>}
   */
  async generateQuestions(questionParams) {
    const {
      subject, // 学科
      knowledgePoint, // 知识点
      difficulty, // 难度：简单、中等、困难
      questionType, // 题型：选择题、填空题、简答题、编程题等
      count = 1, // 题目数量
      grade, // 年级
      additionalRequirements = '' // 额外要求
    } = questionParams

    const prompt = `请根据以下要求生成${count}道${questionType}：

学科：${subject || '通用'}
${knowledgePoint ? `知识点：${knowledgePoint}` : ''}
难度：${difficulty || '中等'}
年级：${grade || '通用'}
${additionalRequirements ? `额外要求：${additionalRequirements}` : ''}

请为每道题目生成以下内容：
1. 题目内容（清晰明确）
${questionType === '选择题' ? '2. 选项（A、B、C、D四个选项）\n3. 正确答案（标注选项）\n4. 解析（简要说明解题思路）' : ''}
${questionType === '填空题' ? '2. 答案（明确标注）\n3. 解析（简要说明解题思路）' : ''}
${questionType === '简答题' || questionType === '编程题' ? '2. 参考答案（提供详细答案）\n3. 评分要点（列出评分的关键点）' : ''}

格式要求：使用清晰的编号，每道题目之间用空行分隔。`

    return this.generateText(prompt)
  }

  /**
   * 分析错题
   * @param {object} errorData - 错题数据
   * @returns {Promise<string>}
   */
  async analyzeErrorQuestions(errorData) {
    const {
      questions = [], // 错题列表
      subject
    } = errorData

    const prompt = `请分析以下学生的错题情况，并给出详细的分析报告和改进建议。

${subject ? `学科：${subject}` : ''}

错题列表：
${questions.map((q, index) => `${index + 1}. ${q.question || q.content || '题目内容缺失'}
   - 正确答案：${q.correctAnswer || '未提供'}
   - 学生答案：${q.studentAnswer || '未提供'}
   - 知识点：${q.knowledgePoint || '未标注'}
`).join('\n')}

请生成一份详细的分析报告，包括：
1. 错题原因分析（知识点掌握不牢固、理解偏差、粗心等）
2. 薄弱知识点总结
3. 学习建议（针对性的练习建议）
4. 改进措施（具体的行动方案）
5. 鼓励性的话语

要求：分析要客观、深入，建议要具体、可操作。`

    return this.generateText(prompt)
  }

  /**
   * 生成教案
   * @param {object} lessonParams - 教案参数
   * @returns {Promise<string>}
   */
  async generateLessonPlan(lessonParams) {
    const {
      subject, // 学科
      grade, // 年级
      topic, // 课题
      duration = 45, // 课时（分钟）
      knowledgePoints = [], // 知识点
      teachingObjectives = [], // 教学目标
      difficulty = '中等' // 难度
    } = lessonParams

    const prompt = `请生成一份完整的教案。

基本信息：
- 学科：${subject || '通用'}
- 年级：${grade || '通用'}
- 课题：${topic || '未指定'}
- 课时：${duration}分钟
- 难度：${difficulty}

${knowledgePoints.length > 0 ? `知识点：
${knowledgePoints.map((kp, i) => `${i + 1}. ${kp}`).join('\n')}
` : ''}

${teachingObjectives.length > 0 ? `教学目标：
${teachingObjectives.map((obj, i) => `${i + 1}. ${obj}`).join('\n')}
` : ''}

请生成一份完整的教案，包括以下部分：
1. 教学目标（知识目标、能力目标、情感目标）
2. 教学重点和难点
3. 教学方法
4. 教学过程（导入、新课讲授、巩固练习、小结、作业布置）
5. 板书设计（简要说明）
6. 教学反思（预留位置）

要求：内容要完整、实用，符合教学规范，适合${duration}分钟的课堂。`

    return this.generateText(prompt)
  }

  /**
   * 学习伙伴对话 - 增强版Prompt
   * @param {string} userMessage - 用户消息
   * @param {array} conversationHistory - 对话历史
   * @param {object} studentInfo - 学生信息（可选）
   * @returns {Promise<string>}
   */
  async learningCompanionChat(userMessage, conversationHistory = [], studentInfo = {}) {
    const systemPrompt = `你是一位友好的AI学习伙伴，你的任务是：
1. 帮助学生学习，解答问题
2. 提供学习建议和方法指导
3. 鼓励学生，提供情感支持
4. 帮助学生制定学习计划和目标
5. 跟踪学习进度，给予反馈

${studentInfo.name ? `当前学生信息：
- 姓名：${studentInfo.name}
- 年级：${studentInfo.grade || '未知'}
- 班级：${studentInfo.className || '未知'}
` : ''}

请保持友好、耐心、鼓励的语调，用简单易懂的语言与学生交流。`

    let prompt = systemPrompt

    // 添加最近的对话历史（最多5轮）
    if (conversationHistory.length > 0) {
      const recentHistory = conversationHistory.slice(-10) // 保留最近10条消息（5轮对话）
      const historyText = recentHistory.map(msg => {
        const role = msg.role === 'user' ? '学生' : 'AI学习伙伴'
        return `${role}：${msg.content}`
      }).join('\n')
      prompt += `\n\n对话历史：\n${historyText}`
    }

    prompt += `\n\n学生：${userMessage}\n\nAI学习伙伴：`

    return this.generateText(prompt, { timeout: 20000 })
  }

  /**
   * 生成学习路径规划
   * @param {object} pathParams - 学习路径参数
   * @returns {Promise<string>}
   */
  async generateLearningPath(pathParams) {
    const {
      studentName,
      currentLevel, // 当前水平
      targetGoal, // 目标
      weakPoints = [], // 薄弱环节
      strengths = [], // 优势
      timeFrame, // 时间框架
      subjects = [] // 学科
    } = pathParams

    const prompt = `请为以下学生生成一份详细的个性化学习路径规划。

学生信息：
- 姓名：${studentName || '学生'}
- 当前水平：${currentLevel || '中等'}
- 目标：${targetGoal || '提升学习成绩'}

${subjects.length > 0 ? `学科：${subjects.join('、')}` : ''}

${weakPoints.length > 0 ? `薄弱环节：
${weakPoints.map((point, i) => `${i + 1}. ${point}`).join('\n')}
` : ''}

${strengths.length > 0 ? `优势：
${strengths.map((strength, i) => `${i + 1}. ${strength}`).join('\n')}
` : ''}

${timeFrame ? `时间框架：${timeFrame}` : ''}

请生成一份详细的学习路径规划，包括：
1. 总体目标设定（短期、中期、长期）
2. 学习路径阶段划分（每个阶段的重点和目标）
3. 知识点学习顺序（建议的学习顺序和关联关系）
4. 学习里程碑设置（关键节点和评估标准）
5. 学习方法和策略建议（针对性的学习方法）
6. 时间安排建议（每周/每月的学习时间分配）
7. 评估和调整机制（如何评估进度和调整计划）

要求：路径要具体、可操作，适合学生当前水平，具有挑战性但可实现。`

    return this.generateText(prompt)
  }

  /**
   * 生成综合素质评价
   * @param {object} evalParams - 评价参数
   * @returns {Promise<string>}
   */
  async generateComprehensiveEvaluation(evalParams) {
    const {
      studentName,
      academicPerformance, // 学业表现
      moralPerformance, // 品德表现
      physicalPerformance, // 体育表现
      aestheticPerformance, // 美育表现
      laborPerformance, // 劳动表现
      strengths, // 优势特长
      weaknesses, // 待改进方面
      overallRating // 总体评价等级
    } = evalParams

    const prompt = `请为以下学生生成一份综合素质评价报告。

学生信息：
- 姓名：${studentName || '学生'}

${academicPerformance ? `学业表现：
${academicPerformance}
` : ''}

${moralPerformance ? `品德表现：
${moralPerformance}
` : ''}

${physicalPerformance ? `体育表现：
${physicalPerformance}
` : ''}

${aestheticPerformance ? `美育表现：
${aestheticPerformance}
` : ''}

${laborPerformance ? `劳动表现：
${laborPerformance}
` : ''}

${strengths ? `优势特长：
${Array.isArray(strengths) ? strengths.map((s, i) => `${i + 1}. ${s}`).join('\n') : strengths}
` : ''}

${weaknesses ? `待改进方面：
${Array.isArray(weaknesses) ? weaknesses.map((w, i) => `${i + 1}. ${w}`).join('\n') : weaknesses}
` : ''}

${overallRating ? `总体评价等级：${overallRating}` : ''}

请生成一份综合素质评价报告，包括：
1. 总体评价（对学生综合素质的整体评价）
2. 各维度评价（德、智、体、美、劳五个维度的详细评价）
3. 优势特长分析（识别学生的优势领域和特长）
4. 发展建议（针对性的改进和发展建议）
5. 未来展望（对学生未来发展的展望和期望）

要求：评价要客观、全面、鼓励性，既肯定优点又指出改进方向，语言温和积极。`

    return this.generateText(prompt)
  }

  /**
   * 生成课件内容
   * @param {object} coursewareParams - 课件参数
   * @returns {Promise<string>}
   */
  async generateCoursewareContent(coursewareParams) {
    const {
      subject, // 学科
      topic, // 课题
      grade, // 年级
      knowledgePoints = [], // 知识点
      duration = 45, // 课时
      teachingObjectives = [] // 教学目标
    } = coursewareParams

    const prompt = `请为以下课程生成一份PPT课件内容框架。

课程信息：
- 学科：${subject || '通用'}
- 课题：${topic || '未指定'}
- 年级：${grade || '通用'}
- 课时：${duration}分钟

${knowledgePoints.length > 0 ? `知识点：
${knowledgePoints.map((kp, i) => `${i + 1}. ${kp}`).join('\n')}
` : ''}

${teachingObjectives.length > 0 ? `教学目标：
${teachingObjectives.map((obj, i) => `${i + 1}. ${obj}`).join('\n')}
` : ''}

请生成一份完整的PPT课件内容框架，包括：
1. 封面页（课程名称、教师、日期）
2. 课程导入（引入话题，激发兴趣）
3. 教学目标（明确本节课的学习目标）
4. 知识讲解（主要知识点的讲解内容大纲）
5. 案例分析（相关案例和实例）
6. 互动环节（课堂互动问题和活动）
7. 练习巩固（课堂练习题或思考题）
8. 课堂小结（本节课内容总结）
9. 课后作业（作业布置）

每页PPT请包含：
- 页面标题
- 主要内容要点（3-5个要点）
- 建议的展示方式（文字、图表、图片等）
- 讲解提示

格式要求：使用清晰的层级结构，每页PPT用分隔符分隔。`

    return this.generateText(prompt)
  }

  /**
   * 生成成绩预测分析
   * @param {object} predictionParams - 预测参数
   * @returns {Promise<string>}
   */
  async generateScorePrediction(predictionParams) {
    const {
      studentName,
      historicalScores = [], // 历史成绩
      recentTrend, // 最近趋势
      weakSubjects = [], // 薄弱科目
      strongSubjects = [], // 优势科目
      examDate, // 考试时间
      currentAverage // 当前平均分
    } = predictionParams

    const prompt = `请基于以下数据，生成一份成绩预测和预警分析报告。

学生信息：
- 姓名：${studentName || '学生'}

${historicalScores.length > 0 ? `历史成绩：
${historicalScores.map((score, i) => {
    const scoreText = typeof score === 'string' ? score : `第${i + 1}次考试：${score.score || score}分（${score.subject || ''}）`
    return `${i + 1}. ${scoreText}`
  }).join('\n')}
` : ''}

${recentTrend ? `最近趋势：${recentTrend}` : ''}

${currentAverage ? `当前平均分：${currentAverage}` : ''}

${weakSubjects.length > 0 ? `薄弱科目：
${weakSubjects.map((s, i) => `${i + 1}. ${s}`).join('\n')}
` : ''}

${strongSubjects.length > 0 ? `优势科目：
${strongSubjects.map((s, i) => `${i + 1}. ${s}`).join('\n')}
` : ''}

${examDate ? `下次考试时间：${examDate}` : ''}

请生成一份详细的预测和预警报告，包括：
1. 成绩趋势分析（基于历史数据分析成绩变化趋势）
2. 成绩预测（预测未来可能的成绩表现）
3. 风险识别（识别可能出现的成绩下降风险）
4. 预警等级评估（高、中、低风险等级）
5. 影响因素分析（影响成绩的主要因素）
6. 干预措施建议（具体的改进建议和行动方案）
7. 时间节点规划（关键时间节点和任务安排）
8. 鼓励性话语（给予学生信心和鼓励）

要求：分析要客观、深入，预测要合理，建议要具体可操作。`

    return this.generateText(prompt)
  }

  /**
   * 生成班级管理洞察
   * @param {object} classParams - 班级参数
   * @returns {Promise<string>}
   */
  async generateClassInsights(classParams) {
    const {
      className,
      grade,
      studentCount,
      averageScore, // 平均分
      scoreDistribution, // 成绩分布
      commonProblems = [], // 共性问题
      outstandingStudents = [], // 优秀学生
      strugglingStudents = [], // 困难学生
      attendanceRate, // 出勤率
      classAtmosphere // 班级氛围
    } = classParams

    const prompt = `请为以下班级生成一份管理洞察分析报告。

班级信息：
- 班级名称：${className || '未知'}
- 年级：${grade || '未知'}
- 学生人数：${studentCount || '未知'}

${averageScore ? `平均成绩：${averageScore}` : ''}

${scoreDistribution ? `成绩分布情况：${scoreDistribution}` : ''}

${attendanceRate ? `出勤率：${attendanceRate}` : ''}

${classAtmosphere ? `班级氛围：${classAtmosphere}` : ''}

${commonProblems.length > 0 ? `共性问题：
${commonProblems.map((p, i) => `${i + 1}. ${p}`).join('\n')}
` : ''}

${outstandingStudents.length > 0 ? `优秀学生（${outstandingStudents.length}人）：
${outstandingStudents.slice(0, 5).map((s, i) => `${i + 1}. ${typeof s === 'string' ? s : s.name || s}`).join('\n')}
` : ''}

${strugglingStudents.length > 0 ? `需要关注的学生（${strugglingStudents.length}人）：
${strugglingStudents.slice(0, 5).map((s, i) => `${i + 1}. ${typeof s === 'string' ? s : s.name || s}`).join('\n')}
` : ''}

请生成一份详细的班级管理洞察报告，包括：
1. 班级整体状况评估（学习状态、氛围、表现等）
2. 优势分析（班级的优势和亮点）
3. 问题诊断（识别的主要问题和挑战）
4. 共性问题分析（深入分析班级共性问题及原因）
5. 个性化关注建议（针对不同学生的关注重点）
6. 管理策略建议（具体的班级管理策略和方法）
7. 改进措施（可行的改进措施和行动计划）
8. 预期目标（下一阶段的目标和期望）

要求：分析要全面、深入，建议要具体、可行，既有数据支撑又有实践指导。`

    return this.generateText(prompt)
  }

  /**
   * 生成考前复习建议
   * @param {object} reviewParams - 复习参数
   * @returns {Promise<string>}
   */
  async generateExamReviewPlan(reviewParams) {
    const {
      studentName,
      examName, // 考试名称
      examDate, // 考试日期
      subjects = [], // 考试科目
      timeRemaining, // 剩余时间（天）
      weakPoints = [], // 薄弱环节
      strongPoints = [], // 优势点
      currentLevel // 当前水平
    } = reviewParams

    const prompt = `请为以下学生生成一份详细的考前复习计划。

学生信息：
- 姓名：${studentName || '学生'}

考试信息：
- 考试名称：${examName || '未知考试'}
- 考试日期：${examDate || '未指定'}
- 剩余时间：${timeRemaining || '未指定'}天

${subjects.length > 0 ? `考试科目：
${subjects.map((s, i) => `${i + 1}. ${s}`).join('\n')}
` : ''}

${currentLevel ? `当前水平：${currentLevel}` : ''}

${weakPoints.length > 0 ? `薄弱环节：
${weakPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}
` : ''}

${strongPoints.length > 0 ? `优势点：
${strongPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}
` : ''}

请生成一份详细的复习计划，包括：
1. 总体复习策略（根据剩余时间制定整体策略）
2. 时间分配建议（每天/每周的时间安排）
3. 重点知识点梳理（需要重点复习的知识点）
4. 薄弱环节强化计划（针对薄弱点的专项复习）
5. 复习方法推荐（有效的复习方法和技巧）
6. 模拟考试建议（模拟考试的时间安排和重点）
7. 考前冲刺计划（考前最后阶段的具体安排）
8. 注意事项和提醒（考试注意事项、心态调整等）

要求：计划要具体、可操作，时间分配要合理，方法要实用有效。`

    return this.generateText(prompt)
  }

  /**
   * 生成学习目标设定建议
   * @param {object} goalParams - 目标参数
   * @returns {Promise<string>}
   */
  async generateLearningGoals(goalParams) {
    const {
      studentName,
      currentLevel, // 当前水平
      aspirations, // 目标/期望
      timeFrame, // 时间框架
      subjects = [], // 相关学科
      strengths = [], // 优势
      areasForImprovement = [] // 待改进领域
    } = goalParams

    const prompt = `请为以下学生生成一份学习目标设定建议。

学生信息：
- 姓名：${studentName || '学生'}

${currentLevel ? `当前水平：${currentLevel}` : ''}

${aspirations ? `目标/期望：${aspirations}` : ''}

${timeFrame ? `时间框架：${timeFrame}` : ''}

${subjects.length > 0 ? `相关学科：
${subjects.map((s, i) => `${i + 1}. ${s}`).join('\n')}
` : ''}

${strengths.length > 0 ? `优势：
${strengths.map((s, i) => `${i + 1}. ${s}`).join('\n')}
` : ''}

${areasForImprovement.length > 0 ? `待改进领域：
${areasForImprovement.map((a, i) => `${i + 1}. ${a}`).join('\n')}
` : ''}

请生成一份学习目标设定建议，包括：
1. 总体目标设定（长期、中期、短期目标）
2. 目标分解（将大目标分解为可执行的小目标）
3. 具体行动步骤（实现目标的具体步骤）
4. 进度追踪方法（如何追踪目标完成情况）
5. 里程碑设置（关键节点和检查点）
6. 目标调整机制（什么情况下需要调整目标）
7. 激励措施（如何保持动力）
8. 预期成果（达成目标后的预期效果）

要求：目标要SMART（具体、可衡量、可达成、相关、有时限），计划要可操作。`

    return this.generateText(prompt)
  }

  /**
   * 生成课堂互动问题
   * @param {object} questionParams - 问题参数
   * @returns {Promise<string>}
   */
  async generateClassroomQuestions(questionParams) {
    const {
      courseContent, // 课程内容
      knowledgePoints = [], // 知识点
      difficulty = '中等', // 难度
      questionType, // 问题类型：知识性、思考性、应用性
      count = 5, // 问题数量
      grade, // 年级
      duration // 课堂时长
    } = questionParams

    const prompt = `请根据以下课程内容生成${count}个课堂互动问题。

课程内容：
${courseContent || '未提供'}

${knowledgePoints.length > 0 ? `知识点：
${knowledgePoints.map((kp, i) => `${i + 1}. ${kp}`).join('\n')}
` : ''}

问题要求：
- 难度：${difficulty || '中等'}
- 类型：${questionType || '混合型（知识性、思考性、应用性）'}
- 数量：${count}个
- 年级：${grade || '通用'}

${duration ? `课堂时长：${duration}分钟` : ''}

请为每个问题生成以下内容：
1. 问题内容（清晰明确，适合课堂提问）
2. 问题类型（知识性/思考性/应用性）
3. 难度等级（简单/中等/困难）
4. 答案要点（参考答案的关键点）
5. 提问时机建议（课程进行到哪个阶段提问最佳）
6. 预期回答时间（预计学生需要多长时间回答）
7. 追问建议（如果学生回答不完整，可以如何追问）
8. 扩展思考（可以引导学生进一步思考的方向）

格式要求：每个问题之间用明显的分隔符区分，使用清晰的编号。`

    return this.generateText(prompt)
  }

  /**
   * 生成作业批改建议
   * @param {object} gradingParams - 批改参数
   * @returns {Promise<string>}
   */
  async generateGradingSuggestions(gradingParams) {
    const {
      assignmentName, // 作业名称
      studentName, // 学生姓名
      questions = [], // 题目列表
      studentAnswers = [], // 学生答案
      correctAnswers = [], // 正确答案
      overallScore, // 总体得分
      totalScore // 总分
    } = gradingParams

    const prompt = `请为以下作业生成批改建议和反馈。

作业信息：
- 作业名称：${assignmentName || '未知作业'}
- 学生姓名：${studentName || '学生'}

${totalScore ? `总分：${totalScore}分` : ''}
${overallScore !== undefined ? `得分：${overallScore}分` : ''}

题目和答案：
${questions.map((q, index) => {
    const studentAns = studentAnswers[index] || '未作答'
    const correctAns = correctAnswers[index] || '未提供'
    return `${index + 1}. 题目：${q}
   正确答案：${correctAns}
   学生答案：${studentAns}
   ${correctAns && studentAns ? (correctAns === studentAns ? '✓ 正确' : '✗ 错误') : ''}`
  }).join('\n\n')}

请生成详细的批改建议，包括：
1. 总体评价（对学生作业的整体评价）
2. 得分分析（各题得分情况和失分原因）
3. 常见错误分析（识别出的常见错误类型）
4. 知识点掌握情况（各知识点的掌握程度）
5. 批改反馈模板（可以使用的具体反馈语句）
6. 改进建议（针对性的改进建议）
7. 鼓励性话语（给予学生正面鼓励）
8. 后续学习建议（下一步学习重点）

要求：反馈要具体、客观，既指出问题又给予鼓励，建议要有针对性。`

    return this.generateText(prompt)
  }

  /**
   * 生成论文写作大纲
   * @param {object} writingParams - 写作参数
   * @returns {Promise<string>}
   */
  async generateWritingOutline(writingParams) {
    const {
      topic, // 主题
      writingType, // 写作类型：论文、报告、作文等
      requirements, // 要求
      wordCount, // 字数要求
      grade, // 年级
      subject // 学科
    } = writingParams

    const prompt = `请为以下写作任务生成详细的写作大纲和指导。

写作信息：
- 主题/题目：${topic || '未指定'}
- 写作类型：${writingType || '通用'}
- 字数要求：${wordCount || '未指定'}
- 年级：${grade || '通用'}
- 学科：${subject || '通用'}

${requirements ? `写作要求：
${requirements}
` : ''}

请生成详细的写作大纲和指导，包括：
1. 文章结构建议（整体框架和段落安排）
2. 各段落大纲（每个段落的内容要点）
3. 开头部分建议（如何开头，吸引读者）
4. 主体部分展开（如何展开论述，论据组织）
5. 结尾部分建议（如何结尾，总结升华）
6. 写作技巧提示（有效的写作方法和技巧）
7. 常见问题避免（需要注意避免的问题）
8. 参考文献建议（可以参考的资料和文献）
9. 写作步骤指导（分步骤的写作指导）
10. 修改检查清单（完成后的检查要点）

格式要求：结构清晰，层次分明，便于学生理解和执行。`

    return this.generateText(prompt)
  }

  /**
   * 生成家校沟通消息
   * @param {object} communicationParams - 沟通参数
   * @returns {Promise<string>}
   */
  async generateParentCommunication(communicationParams) {
    const {
      studentName, // 学生姓名
      messageType, // 消息类型：成绩报告、行为反馈、活动通知、问题沟通等
      urgency, // 紧急程度：一般、重要、紧急
      studentPerformance, // 学生表现
      recentEvents, // 最近事件
      suggestions, // 建议
      positiveAspects = [], // 积极方面
      concerns = [] // 关注事项
    } = communicationParams

    const prompt = `请生成一份家校沟通消息。

学生信息：
- 姓名：${studentName || '学生'}

消息类型：${messageType || '一般沟通'}
紧急程度：${urgency || '一般'}

${studentPerformance ? `学生表现：
${studentPerformance}
` : ''}

${recentEvents ? `最近事件：
${recentEvents}
` : ''}

${positiveAspects.length > 0 ? `积极方面：
${positiveAspects.map((p, i) => `${i + 1}. ${p}`).join('\n')}
` : ''}

${concerns.length > 0 ? `关注事项：
${concerns.map((c, i) => `${i + 1}. ${c}`).join('\n')}
` : ''}

${suggestions ? `建议：
${suggestions}
` : ''}

请生成一份合适的家校沟通消息，要求：
1. 开头问候（礼貌的开场）
2. 主要信息（清晰传达主要信息）
3. 具体描述（客观描述学生情况，有数据支撑）
4. 积极肯定（肯定学生的优点和进步）
5. 关注事项（如有问题，客观描述，不夸大）
6. 合作建议（提出具体的家校合作建议）
7. 结尾表达（表达感谢和期待）

语言要求：
- 语气友好、专业
- 用词准确、客观
- 结构清晰、易读
- 根据紧急程度调整语气

格式：可以直接发送的消息格式。`

    return this.generateText(prompt)
  }

  /**
   * 生成学习资源推荐建议
   * @param {object} recommendParams - 推荐参数
   * @returns {Promise<string>}
   */
  async generateResourceRecommendation(recommendParams) {
    const {
      studentName,
      resources = [], // 资源列表
      weakPoints = [], // 薄弱环节
      learningGoals = [], // 学习目标
      currentLevel, // 当前水平
      subject, // 学科
      recentPerformance // 最近表现
    } = recommendParams

    const prompt = `请为以下学生生成学习资源推荐建议和使用指导。

学生信息：
- 姓名：${studentName || '学生'}
- 学科：${subject || '通用'}
${currentLevel ? `- 当前水平：${currentLevel}` : ''}

${weakPoints.length > 0 ? `薄弱环节：
${weakPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}
` : ''}

${learningGoals.length > 0 ? `学习目标：
${learningGoals.map((g, i) => `${i + 1}. ${g}`).join('\n')}
` : ''}

${recentPerformance ? `最近表现：${recentPerformance}` : ''}

推荐的学习资源：
${resources.map((r, i) => `${i + 1}. ${r.title || r.name || '资源'}
   - 类型：${r.resourceType || r.type || '未知'}
   - 难度：${r.difficultyLevel || r.difficulty || '中等'}
   - 时长：${r.duration || '未知'}分钟
   - 描述：${r.description || '无'}
`).join('\n')}

请生成详细的资源推荐建议，包括：
1. 推荐理由（为什么推荐这些资源，与学生的匹配度）
2. 使用优先级（哪些资源应该优先学习）
3. 学习顺序建议（推荐的资源学习顺序）
4. 学习方法指导（如何使用每个资源，学习重点）
5. 预期效果（学习这些资源后能达到的效果）
6. 时间安排建议（每天/每周的学习时间分配）
7. 学习建议（如何最大化学习效果）
8. 注意事项（需要注意的问题）

要求：推荐理由要具体，使用方法要明确，建议要有针对性。`

    return this.generateText(prompt)
  }
}

// 导出单例
export default new AIUtils()

