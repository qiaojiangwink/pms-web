import request from '@/utils/request'

// 查询自动任务列表
export function listZDCB(query) {
  return request({
    url: '/system/ZDCB/list',
    method: 'get',
    params: query
  })
}

// 查询自动任务详细
export function getZDCB(id) {
  return request({
    url: '/system/ZDCB/' + id,
    method: 'get'
  })
}

// 新增自动任务
export function addZDCB(data) {
  return request({
    url: '/system/ZDCB',
    method: 'post',
    data: data
  })
}

// 修改自动任务
export function updateZDCB(data) {
  return request({
    url: '/system/ZDCB/'+ data.id,
    method: 'put',
    data: data
  })
}

// 删除自动任务
export function delZDCB(id) {
  return request({
    url: '/system/ZDCB/' + id,
    method: 'delete'
  })
}

// 导出自动任务
export function exportZDCB(query) {
  return request({
    url: '/system/ZDCB/export',
    method: 'get',
    params: query
  })
}