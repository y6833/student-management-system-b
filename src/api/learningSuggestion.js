import request from '@/utils/request'

// 生成学习建议
export function generateLearningSuggestions(studentId, subjectId) {
  return request({
    url: '/sms/admin/learning/suggestion/generate',
    method: 'post',
    params: {
      studentId,
      subjectId
    }
  })
}

// 添加学习建议
export function addLearningSuggestion(data) {
  return request({
    url: '/sms/admin/learning/suggestion/add',
    method: 'post',
    data
  })
}

// 更新学习建议
export function updateLearningSuggestion(data) {
  return request({
    url: '/sms/admin/learning/suggestion/update',
    method: 'put',
    data
  })
}

// 删除学习建议
export function deleteLearningSuggestion(id) {
  return request({
    url: `/sms/admin/learning/suggestion/delete/${id}`,
    method: 'delete'
  })
}

// 标记学习建议为已读
export function markSuggestionAsRead(id) {
  return request({
    url: `/sms/admin/learning/suggestion/markAsRead/${id}`,
    method: 'post'
  })
}

// 标记学习建议为已执行
export function markSuggestionAsImplemented(id, feedback) {
  return request({
    url: '/sms/admin/learning/suggestion/markAsImplemented',
    method: 'post',
    params: {
      id,
      feedback
    }
  })
}

// 获取学生学习建议列表
export function getStudentLearningSuggestions(studentId, suggestionType, isRead, isImplemented) {
  return request({
    url: '/sms/admin/learning/suggestion/list',
    method: 'get',
    params: {
      studentId,
      suggestionType,
      isRead,
      isImplemented
    }
  })
}

// 获取学生未读的学习建议
export function getStudentUnreadSuggestions(studentId) {
  return request({
    url: `/sms/admin/learning/suggestion/unread/${studentId}`,
    method: 'get'
  })
}

// 获取学生高优先级的学习建议
export function getStudentHighPrioritySuggestions(studentId, minPriority = 3) {
  return request({
    url: '/sms/admin/learning/suggestion/highPriority',
    method: 'get',
    params: {
      studentId,
      minPriority
    }
  })
}

// 创建个性化学习计划
export function createLearningPlan(studentId, subjectIds, startDate, endDate, title, description) {
  return request({
    url: '/sms/admin/learning/suggestion/plan/create',
    method: 'post',
    params: {
      studentId,
      subjectIds,
      startDate,
      endDate,
      title,
      description
    }
  })
}

// 添加学习计划项目
export function addLearningPlanItem(data) {
  return request({
    url: '/sms/admin/learning/suggestion/plan/item/add',
    method: 'post',
    data
  })
}

// 更新学习计划项目
export function updateLearningPlanItem(data) {
  return request({
    url: '/sms/admin/learning/suggestion/plan/item/update',
    method: 'put',
    data
  })
}

// 删除学习计划项目
export function deleteLearningPlanItem(id) {
  return request({
    url: `/sms/admin/learning/suggestion/plan/item/delete/${id}`,
    method: 'delete'
  })
}

// 完成学习计划项目
export function completeLearningPlanItem(id, feedback) {
  return request({
    url: '/sms/admin/learning/suggestion/plan/item/complete',
    method: 'post',
    params: {
      id,
      feedback
    }
  })
}

// 获取学生学习计划列表
export function getStudentLearningPlans(studentId, status) {
  return request({
    url: '/sms/admin/learning/suggestion/plan/list',
    method: 'get',
    params: {
      studentId,
      status
    }
  })
}

// 获取学习计划详情
export function getLearningPlanDetails(planId) {
  return request({
    url: `/sms/admin/learning/suggestion/plan/details/${planId}`,
    method: 'get'
  })
}

// 获取学习计划项目列表
export function getLearningPlanItems(planId, status) {
  return request({
    url: '/sms/admin/learning/suggestion/plan/items',
    method: 'get',
    params: {
      planId,
      status
    }
  })
}

// 更新学习计划状态
export function updateLearningPlanStatus(planId, status) {
  return request({
    url: '/sms/admin/learning/suggestion/plan/updateStatus',
    method: 'post',
    params: {
      planId,
      status
    }
  })
}

// 获取学习方法建议
export function getLearningMethodSuggestions(studentId, subjectId, knowledgeId) {
  return request({
    url: '/sms/admin/learning/suggestion/method',
    method: 'get',
    params: {
      studentId,
      subjectId,
      knowledgeId
    }
  })
}

// 获取复习重点建议
export function getReviewFocusSuggestions(studentId, subjectId, examId) {
  return request({
    url: '/sms/admin/learning/suggestion/reviewFocus',
    method: 'get',
    params: {
      studentId,
      subjectId,
      examId
    }
  })
}

// 生成时间管理计划
export function generateTimeManagementPlan(studentId, subjectIds, daysBeforeExam) {
  return request({
    url: '/sms/admin/learning/suggestion/timeManagement',
    method: 'get',
    params: {
      studentId,
      subjectIds,
      daysBeforeExam
    }
  })
}
