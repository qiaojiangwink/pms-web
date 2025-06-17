import request from '@/utils/request'

// 查询用电记录列表
export function listElectricUsage(query) {
  return request({
    url: '/system/electricUsage/list',
    method: 'get',
    params: query
  })
}

// 查询用电记录详细
export function getElectricUsage(id) {
  return request({
    url: '/system/electricUsage/' + id,
    method: 'get'
  })
}

// 获取用电统计数据
export function getElectricUsageStats(query) {
  return request({
    url: '/system/electricUsage/stats',
    method: 'get',
    params: query
  })
}

// 导出用电记录
export function exportElectricUsage(query) {
  return request({
    url: '/system/electricUsage/export',
    method: 'get',
    params: query,
    responseType: 'blob'
  })
}

// 获取门牌号列表（用于下拉选择）
export function getAddressList() {
  return request({
    url: '/system/electricUsage/addresses',
    method: 'get'
  })
}

// 获取电表类型列表
export function getMeterTypeList() {
  return request({
    url: '/system/electricUsage/meterTypes',
    method: 'get'
  })
}

// 获取电表类型树形结构
export function getMeterTypeTree() {
  return request({
    url: '/system/electricUsage/meterTypeTree',
    method: 'get'
  })
}

// 根据父类型ID获取子类型
export function getMeterTypeChildren(parentId) {
  return request({
    url: '/system/electricUsage/meterTypes/children/' + parentId,
    method: 'get'
  })
}