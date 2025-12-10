import request from '@/utils/request'

// AI学生评语生成
export function generateStudentComment(data) {
  return request({
    url: '/ai/generate-comment',
    method: 'POST',
    data
  })
}

// AI智能出题
export function generateQuestions(data) {
  return request({
    url: '/ai/generate-questions',
    method: 'POST',
    data
  })
}

// AI错题分析
export function analyzeErrorQuestions(data) {
  return request({
    url: '/ai/analyze-errors',
    method: 'POST',
    data
  })
}

// AI教案生成
export function generateLessonPlan(data) {
  return request({
    url: '/ai/generate-lesson-plan',
    method: 'POST',
    data
  })
}

// 保存生成的内容（题目、教案等）
export function saveGeneratedContent(data) {
  return request({
    url: '/ai/save-content',
    method: 'POST',
    data
  })
}

