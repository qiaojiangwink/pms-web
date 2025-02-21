import request from '@/utils/request'

// 查询电表号列表
export function listElectricMeters(query) {
  return request({
    url: '/system/meters/list',
    method: 'get',
    params: query
  })
}
