import request from '@/utils/request'

// 获取成绩分布图表数据
export function getScoreDistributionChart(examId, subjectId, classId) {
  return request({
    url: '/sms/admin/score/analysis/getScoreDistributionChart',
    method: 'get',
    params: {
      examId,
      subjectId,
      classId
    }
  })
}

// 获取考试难度系数
export function getExamDifficulty(examId, subjectId) {
  return request({
    url: '/sms/admin/score/analysis/getExamDifficulty',
    method: 'get',
    params: {
      examId,
      subjectId
    }
  })
}

// 分析学生成绩进步情况
export function analyzeStudentProgress(studentId, examIdBefore, examIdAfter, subjectId) {
  return request({
    url: '/sms/admin/score/analysis/analyzeStudentProgress',
    method: 'get',
    params: {
      studentId,
      examIdBefore,
      examIdAfter,
      subjectId
    }
  })
}

// 获取班级排名段数据
export function getClassRankSegment(examId, subjectId, classId, rankingRange) {
  return request({
    url: '/sms/admin/score/analysis/getClassRankSegment',
    method: 'get',
    params: {
      examId,
      subjectId,
      classId,
      rankingRange
    }
  })
}

// 检测成绩异常波动
export function detectScoreAnomaly(studentId, examId, subjectId) {
  return request({
    url: '/sms/admin/score/analysis/detectScoreAnomaly',
    method: 'get',
    params: {
      studentId,
      examId,
      subjectId
    }
  })
}

// 生成考试质量分析报告
export function generateExamQualityReport(examId, subjectId) {
  return request({
    url: '/sms/admin/score/analysis/generateExamQualityReport',
    method: 'get',
    params: {
      examId,
      subjectId
    }
  })
}
