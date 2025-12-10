import request from '@/utils/request'

// 添加学生错题记录
export function addStudentWrongQuestion(data) {
  return request({
    url: '/sms/admin/learning/diagnosis/wrongQuestion/add',
    method: 'post',
    data
  })
}

// 更新学生错题记录
export function updateStudentWrongQuestion(data) {
  return request({
    url: '/sms/admin/learning/diagnosis/wrongQuestion/update',
    method: 'put',
    data
  })
}

// 标记错题为已解决
export function resolveWrongQuestion(id, note) {
  return request({
    url: '/sms/admin/learning/diagnosis/wrongQuestion/resolve',
    method: 'post',
    params: {
      id,
      note
    }
  })
}

// 获取学生错题列表
export function getStudentWrongQuestions(studentId, subjectId, isResolved) {
  return request({
    url: '/sms/admin/learning/diagnosis/wrongQuestion/list',
    method: 'get',
    params: {
      studentId,
      subjectId,
      isResolved
    }
  })
}

// 获取学生错题分析
export function analyzeStudentWrongQuestions(studentId, subjectId) {
  return request({
    url: '/sms/admin/learning/diagnosis/wrongQuestion/analyze',
    method: 'get',
    params: {
      studentId,
      subjectId
    }
  })
}

// 获取学生错题知识点分布
export function getWrongQuestionKnowledgeDistribution(studentId, subjectId) {
  return request({
    url: '/sms/admin/learning/diagnosis/wrongQuestion/knowledgeDistribution',
    method: 'get',
    params: {
      studentId,
      subjectId
    }
  })
}

// 获取学生错题类型分布
export function getWrongQuestionTypeDistribution(studentId, subjectId) {
  return request({
    url: '/sms/admin/learning/diagnosis/wrongQuestion/typeDistribution',
    method: 'get',
    params: {
      studentId,
      subjectId
    }
  })
}

// 获取学生错题频率最高的知识点
export function getMostFrequentWrongKnowledgePoints(studentId, subjectId, limit = 5) {
  return request({
    url: '/sms/admin/learning/diagnosis/wrongQuestion/frequentKnowledgePoints',
    method: 'get',
    params: {
      studentId,
      subjectId,
      limit
    }
  })
}

// 智能识别学生薄弱环节
export function identifyWeakPoints(studentId, subjectId) {
  return request({
    url: '/sms/admin/learning/diagnosis/weakPoints',
    method: 'get',
    params: {
      studentId,
      subjectId
    }
  })
}

// 获取学生能力评估
export function getStudentAbilityAssessment(studentId, subjectId) {
  return request({
    url: '/sms/admin/learning/diagnosis/abilityAssessment',
    method: 'get',
    params: {
      studentId,
      subjectId
    }
  })
}

// 获取学生学习状态诊断
export function getLearningStatusDiagnosis(studentId, subjectId) {
  return request({
    url: '/sms/admin/learning/diagnosis/learningStatus',
    method: 'get',
    params: {
      studentId,
      subjectId
    }
  })
}

// 获取学生错题推荐练习
export function getRecommendedExercises(studentId, subjectId, limit = 5) {
  return request({
    url: '/sms/admin/learning/diagnosis/recommendedExercises',
    method: 'get',
    params: {
      studentId,
      subjectId,
      limit
    }
  })
}
