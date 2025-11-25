import request from '@/utils/request'

// 查询错误日志列表
export function listMeterErrorLog(query) {
  return request({
    url: '/system/meterErrorLog/list',
    method: 'get',
    params: query
  })
}

// 查询错误日志详情
export function getMeterErrorLog(id) {
  return request({
    url: '/system/meterErrorLog/' + id,
    method: 'get'
  })
}

// 处理错误日志（单条）
export function handleError(id, handleBy, handleRemark) {
  return request({
    url: '/system/meterErrorLog/handle/' + id,
    method: 'put',
    data: { handleBy, handleRemark }
  })
}

// 批量处理错误日志
export function batchHandleErrors(ids, handleBy, handleRemark) {
  return request({
    url: '/system/meterErrorLog/batchHandle',
    method: 'put',
    data: { ids, handleBy, handleRemark }
  })
}

// 获取未处理数量
export function getUnhandledCount() {
  return request({
    url: '/system/meterErrorLog/unhandledCount',
    method: 'get'
  })
}

// 导出错误日志（按日期区间）
export function exportMeterErrorLog(startDate, endDate) {
  return request({
    url: '/system/meterErrorLog/export',
    method: 'post',
    params: { startDate, endDate },
    responseType: 'blob'
  })
}

// 删除错误日志
export function delMeterErrorLog(id) {
  return request({
    url: '/system/meterErrorLog/' + id,
    method: 'delete'
  })
}
