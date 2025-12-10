import request from '@/utils/request'

// 记录学习效率
export function recordLearningEfficiency(data) {
  return request({
    url: '/sms/admin/learning/efficiency/record',
    method: 'post',
    data
  })
}

// 更新学习效率记录
export function updateLearningEfficiency(data) {
  return request({
    url: '/sms/admin/learning/efficiency/update',
    method: 'put',
    data
  })
}

// 获取学生在指定日期的学习效率记录
export function getLearningEfficiencyByDate(studentId, subjectId, date) {
  return request({
    url: '/sms/admin/learning/efficiency/getByDate',
    method: 'get',
    params: {
      studentId,
      subjectId,
      date
    }
  })
}

// 获取学生在指定日期范围内的学习效率记录
export function getLearningEfficiencyByDateRange(studentId, subjectId, startDate, endDate) {
  return request({
    url: '/sms/admin/learning/efficiency/getByDateRange',
    method: 'get',
    params: {
      studentId,
      subjectId,
      startDate,
      endDate
    }
  })
}

// 分析学生的学习效率
export function analyzeLearningEfficiency(studentId, subjectId, startDate, endDate, period) {
  return request({
    url: '/sms/admin/learning/efficiency/analyze',
    method: 'get',
    params: {
      studentId,
      subjectId,
      startDate,
      endDate,
      period
    }
  })
}

// 获取学生的学习效率分析记录
export function getLearningEfficiencyAnalysis(studentId, subjectId, period, limit = 5) {
  return request({
    url: '/sms/admin/learning/efficiency/getAnalysis',
    method: 'get',
    params: {
      studentId,
      subjectId,
      period,
      limit
    }
  })
}

// 获取学生最新的学习效率分析记录
export function getLatestLearningEfficiencyAnalysis(studentId, subjectId, period) {
  return request({
    url: '/sms/admin/learning/efficiency/getLatestAnalysis',
    method: 'get',
    params: {
      studentId,
      subjectId,
      period
    }
  })
}

// 获取学习效率趋势数据
export function getLearningEfficiencyTrend(studentId, subjectId, startDate, endDate) {
  return request({
    url: '/sms/admin/learning/efficiency/getTrend',
    method: 'get',
    params: {
      studentId,
      subjectId,
      startDate,
      endDate
    }
  })
}

// 获取学习效率统计数据
export function getLearningEfficiencyStatistics(studentId, subjectId, startDate, endDate) {
  return request({
    url: '/sms/admin/learning/efficiency/getStatistics',
    method: 'get',
    params: {
      studentId,
      subjectId,
      startDate,
      endDate
    }
  })
}

// 生成学习效率改进建议
export function generateEfficiencyImprovementSuggestions(studentId, subjectId) {
  return request({
    url: '/sms/admin/learning/efficiency/generateSuggestions',
    method: 'get',
    params: {
      studentId,
      subjectId
    }
  })
}
