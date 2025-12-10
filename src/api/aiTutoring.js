import request from '@/utils/request'

// 创建辅导会话
export function createTutoring(data) {
  return request({
    url: '/admin/ai/tutoring/create',
    method: 'post',
    data
  })
}

// 获取辅导会话
export function getTutoring(id) {
  return request({
    url: `/admin/ai/tutoring/${id}`,
    method: 'get'
  })
}

// 获取学生的辅导会话列表
export function getStudentTutorings(studentId, limit = 10) {
  return request({
    url: `/admin/ai/tutoring/student/${studentId}`,
    method: 'get',
    params: { limit }
  })
}

// 获取学生的活跃辅导会话
export function getStudentActiveTutorings(studentId) {
  return request({
    url: `/admin/ai/tutoring/student/${studentId}/active`,
    method: 'get'
  })
}

// 获取学生的已完成辅导会话
export function getStudentCompletedTutorings(studentId, limit = 10) {
  return request({
    url: `/admin/ai/tutoring/student/${studentId}/completed`,
    method: 'get',
    params: { limit }
  })
}

// 更新辅导会话
export function updateTutoring(data) {
  return request({
    url: '/admin/ai/tutoring/update',
    method: 'put',
    data
  })
}

// 更新辅导会话状态
export function updateTutoringStatus(id, status) {
  return request({
    url: `/admin/ai/tutoring/${id}/status`,
    method: 'put',
    params: { status }
  })
}

// 删除辅导会话
export function deleteTutoring(id) {
  return request({
    url: `/admin/ai/tutoring/${id}`,
    method: 'delete'
  })
}

// 获取会话的消息列表
export function getMessages(tutoringId) {
  return request({
    url: `/admin/ai/tutoring/${tutoringId}/messages`,
    method: 'get'
  })
}

// 发送消息
export function sendMessage(tutoringId, content) {
  return request({
    url: `/admin/ai/tutoring/${tutoringId}/send`,
    method: 'post',
    data: { content }
  })
}

// 添加消息
export function addMessage(data) {
  return request({
    url: '/admin/ai/tutoring/message/add',
    method: 'post',
    data
  })
}

// 标记消息为已读
export function markMessagesAsRead(tutoringId, role) {
  return request({
    url: `/admin/ai/tutoring/${tutoringId}/read`,
    method: 'put',
    params: { role }
  })
}

// 获取学生辅导会话统计数据
export function getStudentTutoringStatistics(studentId) {
  return request({
    url: `/admin/ai/tutoring/student/${studentId}/statistics`,
    method: 'get'
  })
}

// 生成辅导会话摘要
export function generateTutoringSummary(tutoringId) {
  return request({
    url: `/admin/ai/tutoring/${tutoringId}/summary`,
    method: 'post'
  })
}
