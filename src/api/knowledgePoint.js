import request from '@/utils/request'

/**
 * 添加知识点
 * @param {Object} data 知识点信息
 * @returns {Promise} 请求Promise
 */
export function addKnowledgePoint(data) {
  return request({
    url: '/sms/admin/knowledge/add',
    method: 'post',
    data
  })
}

/**
 * 更新知识点
 * @param {Object} data 知识点信息
 * @returns {Promise} 请求Promise
 */
export function updateKnowledgePoint(data) {
  return request({
    url: '/sms/admin/knowledge/update',
    method: 'put',
    data
  })
}

/**
 * 删除知识点
 * @param {String} id 知识点ID
 * @returns {Promise} 请求Promise
 */
export function deleteKnowledgePoint(id) {
  return request({
    url: `/sms/admin/knowledge/delete/${id}`,
    method: 'delete'
  })
}

/**
 * 根据ID获取知识点
 * @param {String} id 知识点ID
 * @returns {Promise} 请求Promise
 */
export function getKnowledgePointById(id) {
  return request({
    url: `/sms/admin/knowledge/get/${id}`,
    method: 'get'
  })
}

/**
 * 根据学科ID获取知识点列表
 * @param {String} subjectId 学科ID
 * @returns {Promise} 请求Promise
 */
export function getKnowledgePointsBySubject(subjectId) {
  return request({
    url: `/sms/admin/knowledge/list/${subjectId}`,
    method: 'get'
  })
}

/**
 * 获取所有知识点列表
 * @returns {Promise} 请求Promise
 */
export function getKnowledgePointList() {
  return request({
    url: '/sms/admin/knowledge/list',
    method: 'get'
  })
}

/**
 * 根据父知识点ID获取子知识点列表
 * @param {String} parentId 父知识点ID
 * @returns {Promise} 请求Promise
 */
export function getKnowledgePointsByParentId(parentId) {
  return request({
    url: `/sms/admin/knowledge/children/${parentId}`,
    method: 'get'
  })
}

/**
 * 获取知识点树结构
 * @param {String} subjectId 学科ID
 * @returns {Promise} 请求Promise
 */
export function getKnowledgePointTree(subjectId) {
  return request({
    url: `/sms/admin/knowledge/tree/${subjectId}`,
    method: 'get'
  })
}

/**
 * 添加知识点关联
 * @param {Object} data 知识点关联信息
 * @returns {Promise} 请求Promise
 */
export function addKnowledgeRelation(data) {
  return request({
    url: '/sms/admin/knowledge/relation/add',
    method: 'post',
    data
  })
}

/**
 * 删除知识点关联
 * @param {String} id 关联ID
 * @returns {Promise} 请求Promise
 */
export function deleteKnowledgeRelation(id) {
  return request({
    url: `/sms/admin/knowledge/relation/delete/${id}`,
    method: 'delete'
  })
}

/**
 * 获取知识点关联列表
 * @param {String} knowledgeId 知识点ID
 * @returns {Promise} 请求Promise
 */
export function getKnowledgeRelations(knowledgeId) {
  return request({
    url: `/sms/admin/knowledge/relation/list/${knowledgeId}`,
    method: 'get'
  })
}

/**
 * 获取知识点关联图数据
 * @param {String} subjectId 学科ID
 * @returns {Promise} 请求Promise
 */
export function getKnowledgeRelationGraph(subjectId) {
  return request({
    url: `/sms/admin/knowledge/relation/graph/${subjectId}`,
    method: 'get'
  })
}

/**
 * 获取学生薄弱知识点
 * @param {String} studentId 学生ID
 * @param {String} subjectId 学科ID
 * @param {Number} threshold 阈值，低于该值的视为薄弱知识点
 * @returns {Promise} 请求Promise
 */
export function getStudentWeakKnowledgePoints(studentId, subjectId, threshold = 0.6) {
  return request({
    url: '/sms/admin/knowledge/weak',
    method: 'get',
    params: {
      studentId,
      subjectId,
      threshold
    }
  })
}

/**
 * 获取知识点掌握度雷达图数据
 * @param {String} studentId 学生ID
 * @param {String} subjectId 学科ID
 * @returns {Promise} 请求Promise
 */
export function getKnowledgeMasteryRadarData(studentId, subjectId) {
  return request({
    url: '/sms/admin/knowledge/mastery/radar',
    method: 'get',
    params: {
      studentId,
      subjectId
    }
  })
}
