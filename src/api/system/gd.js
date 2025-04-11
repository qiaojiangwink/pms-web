import request from '@/utils/request'

// 查询购电日志列表
export function listGd(query) {
  return request({
    url: '/system/gd/list',
    method: 'get',
    params: query
  })
}

// 查询购电日志详细
export function getGd(id) {
  return request({
    url: '/system/gd/' + id,
    method: 'get'
  })
}

// 新增购电日志
export function addGd(data) {
  return request({
    url: '/system/gd',
    method: 'post',
    data: data
  })
}

// 修改购电日志
export function updateGd(data) {
  return request({
    url: '/system/gd/'+ data.id,
    method: 'put',
    data: data
  })
}

// 删除购电日志
export function delGd(id) {
  return request({
    url: '/system/gd/' + id,
    method: 'delete'
  })
}

// 导出购电日志
export function exportGd(query) {
  return request({
    url: '/system/gd/export',
    method: 'get',
    params: query
  })
}