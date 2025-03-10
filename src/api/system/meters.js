import request from '@/utils/request'

// 查询电表管理列表
export function listMeters(query) {
  return request({
    url: '/system/meters/list',
    method: 'get',
    params: query
  })
}

// 查询电表管理详细
export function getMeters(id) {
  return request({
    url: '/system/meters/' + id,
    method: 'get'
  })
}

// 新增电表管理
export function addMeters(data) {
  return request({
    url: '/system/meters',
    method: 'post',
    data: data
  })
}

// 修改电表管理
export function updateMeters(data) {
  return request({
    url: '/system/meters/'+ data.id,
    method: 'put',
    data: data
  })
}

// 删除电表管理
export function delMeters(id) {
  return request({
    url: '/system/meters/' + id,
    method: 'delete'
  })
}

// 导出电表管理
export function exportMeters(query) {
  return request({
    url: '/system/meters/export',
    method: 'get',
    params: query
  })
}

// 抄表操作
export function readMeter(meterNumber, householdNumber) {
  return request({
    url: '/system/meters/read',
    method: 'post',
    data: { meterNumber, householdNumber }
  })
}

// 写表操作
export function writeMeter(meterNumber, householdNumber, remainingPower) {
  return request({
    url: '/system/meters/write',
    method: 'post',
    data: { meterNumber, householdNumber, remainingPower }
  })
}

// 分合闸控制
export function switchControl(meterNumber, householdNumber, switchCommand) {
  return request({
    url: '/system/meters/switch',
    method: 'post',
    data: { meterNumber, householdNumber, switchCommand }
  })
}

// 功率设置
export function setPower(meterNumber, householdNumber, powerSetting) {
  return request({
    url: '/system/meters/power',
    method: 'post',
    data: { meterNumber, householdNumber, powerSetting }
  })
}
