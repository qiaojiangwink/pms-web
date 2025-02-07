import request from '@/utils/request'

export function listWxUser(query) {
  return request({
    url: '/owner/wxUser/list',
    method: 'get',
    params: query
  })
}

export function addWxUser(obj) {
  return request({
    url: '/owner/wxUser',
    method: 'post',
    data: obj
  })
}

export function getWxUser(id) {
  return request({
    url: '/owner/wxUser/' + id,
    method: 'get'
  })
}

export function delWxUser(id) {
  return request({
    url: '/owner/wxUser/' + id,
    method: 'delete'
  })
}

export function updateWxUser(obj) {
  return request({
    url: '/owner/wxUser',
    method: 'put',
    data: obj
  })
}
