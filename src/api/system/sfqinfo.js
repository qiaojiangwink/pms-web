import request from '@/utils/request'

// 查询收发器管理列表
export function listSfqinfo(query) {
  return request({
    url: '/system/sfqinfo/list',
    method: 'get',
    params: query
  })
}

// 查询收发器管理详细
export function getSfqinfo(bh) {
  return request({
    url: '/system/sfqinfo/' + bh,
    method: 'get'
  })
}

// 新增收发器管理
export function addSfqinfo(data) {
  return request({
    url: '/system/sfqinfo',
    method: 'post',
    data: data
  })
}

// 修改收发器管理
export function updateSfqinfo(data) {
  return request({
    url: '/system/sfqinfo/'+ data.bh,
    method: 'put',
    data: data
  })
}

// 删除收发器管理
export function delSfqinfo(bh) {
  return request({
    url: '/system/sfqinfo/' + bh,
    method: 'delete'
  })
}

// 导出收发器管理
export function exportSfqinfo(query) {
  return request({
    url: '/system/sfqinfo/export',
    method: 'get',
    params: query
  })
}