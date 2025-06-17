import request from '@/utils/request'

// 查询电表类型列表
export function listMeterType(query) {
  return request({
    url: '/system/meterType/list',
    method: 'get',
    params: query
  })
}

// 查询电表类型树形结构
export function getMeterTypeTree(query) {
  return request({
    url: '/system/meterType/tree',
    method: 'get',
    params: query
  })
}

// 根据父ID查询子类型
export function getMeterTypeChildren(parentId) {
  return request({
    url: '/system/meterType/children/' + parentId,
    method: 'get'
  })
}

// 查询电表类型详细
export function getMeterType(id) {
  return request({
    url: '/system/meterType/' + id,
    method: 'get'
  })
}

// 新增电表类型
export function addMeterType(data) {
  return request({
    url: '/system/meterType',
    method: 'post',
    data: data
  })
}

// 修改电表类型
export function updateMeterType(data) {
  return request({
    url: '/system/meterType',
    method: 'put',
    data: data
  })
}

// 删除电表类型
export function delMeterType(id) {
  return request({
    url: '/system/meterType/' + id,
    method: 'delete'
  })
}

// 校验类型编码
export function checkTypeCodeUnique(data) {
  return request({
    url: '/system/meterType/checkTypeCodeUnique',
    method: 'post',
    data: data
  })
}