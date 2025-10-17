import request from '@/utils/request'

// 查询电表统计列表
export function listMeterTypeSummary(query) {
  return request({
    url: '/system/meterTypeSummary/list',
    method: 'get',
    params: query
  })
}

// 查询电表统计树形结构
export function getMeterTypeSummaryTree(query) {
  return request({
    url: '/system/meterTypeSummary/tree',
    method: 'get',
    params: query
  })
}

