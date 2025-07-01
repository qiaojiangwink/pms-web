import request from '@/utils/request'

// 查询电表操作日志列表
export function listMeterOperationLog(query) {
  return request({
    url: '/system/meterOperationLog/list',
    method: 'get',
    params: query
  })
}

// 查询电表操作日志详细
export function getMeterOperationLog(id) {
  return request({
    url: '/system/meterOperationLog/' + id,
    method: 'get'
  })
}

// 导出电表操作日志
export function exportMeterOperationLog(query) {
  return request({
    url: '/system/meterOperationLog/export',
    method: 'get',
    params: query
  })
}

// 删除电表操作日志
export function delMeterOperationLog(id) {
  return request({
    url: '/system/meterOperationLog/' + id,
    method: 'delete'
  })
}

// 批量删除电表操作日志
export function batchDelMeterOperationLog(ids) {
  return request({
    url: '/system/meterOperationLog/' + ids,
    method: 'delete'
  })
}

// 清空电表操作日志
export function clearMeterOperationLog() {
  return request({
    url: '/system/meterOperationLog/clear',
    method: 'delete'
  })
}

// 获取操作统计信息
export function getMeterOperationStats(query) {
  return request({
    url: '/system/meterOperationLog/stats',
    method: 'get',
    params: query
  })
}