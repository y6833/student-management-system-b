import request from '@/utils/request'

// 添加学习资源
export function addLearningResource(data) {
  return request({
    url: '/admin/learning/resource/add',
    method: 'post',
    data
  })
}

// 更新学习资源
export function updateLearningResource(data) {
  return request({
    url: '/admin/learning/resource/update',
    method: 'put',
    data
  })
}

// 删除学习资源
export function deleteLearningResource(id) {
  return request({
    url: `/admin/learning/resource/delete/${id}`,
    method: 'delete'
  })
}

// 获取学习资源详情
export function getLearningResourceById(id) {
  return request({
    url: `/admin/learning/resource/detail/${id}`,
    method: 'get'
  })
}

// 获取学习资源列表
export function getLearningResources(subjectId, resourceType, difficultyLevel, keyword) {
  return request({
    url: '/admin/learning/resource/list',
    method: 'get',
    params: {
      subjectId,
      resourceType,
      difficultyLevel,
      keyword
    }
  })
}

// 添加资源知识点关联
export function addResourceKnowledge(data) {
  return request({
    url: '/admin/learning/resource/knowledge/add',
    method: 'post',
    data
  })
}

// 删除资源知识点关联
export function deleteResourceKnowledge(id) {
  return request({
    url: `/admin/learning/resource/knowledge/delete/${id}`,
    method: 'delete'
  })
}

// 获取资源关联的知识点
export function getResourceKnowledgePoints(resourceId) {
  return request({
    url: `/admin/learning/resource/knowledge/list/${resourceId}`,
    method: 'get'
  })
}

// 获取知识点关联的资源
export function getKnowledgeResources(knowledgeId) {
  return request({
    url: `/admin/learning/resource/knowledge/resources/${knowledgeId}`,
    method: 'get'
  })
}

// 获取学生收藏的资源列表
export function getStudentFavoriteResources(studentId, groupName) {
  return request({
    url: '/admin/learning/resource/favorite/list',
    method: 'get',
    params: {
      studentId,
      groupName
    }
  })
}

// 获取学生的资源学习记录
export function getStudentLearningRecords(studentId, isCompleted) {
  return request({
    url: '/admin/learning/resource/learning/records',
    method: 'get',
    params: {
      studentId,
      isCompleted
    }
  })
}

// 获取资源的学习统计数据
export function getResourceStatistics(resourceId) {
  return request({
    url: `/admin/learning/resource/statistics/${resourceId}`,
    method: 'get'
  })
}

// 基于学生薄弱环节推荐学习资源
export function recommendResourcesByWeakPoints(studentId, subjectId, limit = 5) {
  return request({
    url: '/admin/learning/resource/recommend/weakPoints',
    method: 'get',
    params: {
      studentId,
      subjectId,
      limit
    }
  })
}

// 基于学生学习历史推荐学习资源
export function recommendResourcesByHistory(studentId, limit = 5) {
  return request({
    url: '/admin/learning/resource/recommend/history',
    method: 'get',
    params: {
      studentId,
      limit
    }
  })
}

// 基于学生兴趣推荐学习资源
export function recommendResourcesByInterest(studentId, limit = 5) {
  return request({
    url: '/admin/learning/resource/recommend/interest',
    method: 'get',
    params: {
      studentId,
      limit
    }
  })
}

// 获取热门学习资源
export function getHotResources(subjectId, limit = 5) {
  return request({
    url: '/admin/learning/resource/hot',
    method: 'get',
    params: {
      subjectId,
      limit
    }
  })
}

// 获取最新学习资源
export function getLatestResources(subjectId, limit = 5) {
  return request({
    url: '/admin/learning/resource/latest',
    method: 'get',
    params: {
      subjectId,
      limit
    }
  })
}

// 获取高评分学习资源
export function getTopRatedResources(subjectId, limit = 5) {
  return request({
    url: '/admin/learning/resource/topRated',
    method: 'get',
    params: {
      subjectId,
      limit
    }
  })
}
