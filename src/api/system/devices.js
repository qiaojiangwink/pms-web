import request from '@/utils/request'

// 查询设备表列表
export function listDevices(query) {
  return request({
    url: '/system/devices/list',
    method: 'get',
    params: query
  })
}

// 查询设备表详细
export function getDevices(id) {
  return request({
    url: '/system/devices/' + id,
    method: 'get'
  })
}

// 新增设备表
export function addDevices(data) {
  return request({
    url: '/system/devices',
    method: 'post',
    data: data
  })
}

// 修改设备表
export function updateDevices(data) {
  return request({
    url: '/system/devices/'+ data.id,
    method: 'put',
    data: data
  })
}

// 删除设备表
export function delDevices(id) {
  return request({
    url: '/system/devices/' + id,
    method: 'delete'
  })
}

// 导出设备表
export function exportDevices(query) {
  return request({
    url: '/system/devices/export',
    method: 'get',
    params: query
  })
}


// 获取设备绑定的电表号
export function getDeviceBoundMeters(deviceNumber) {
  return request({
    url: '/api/device-subtable/bindings/' + deviceNumber,
    method: 'get'
  });
}

// 绑定/更新设备电表（调用不同接口）
export function bindDeviceMeters(deviceNumber, meterNumbers, isUpdate = false) {
  if (isUpdate) {
    // 如果是更新操作，调用 update 接口
    return request({
      url: '/api/device-subtable/update',
      method: 'put',
      data: {
        deviceNumber: deviceNumber,
        meterNumbers: meterNumbers
      }
    });
  } else {
    // 如果是新增操作，调用 save 接口
    return request({
      url: '/api/device-subtable/save',
      method: 'post',
      data: {
        deviceNumber: deviceNumber,
        meterNumbers: meterNumbers
      }
    });
  }
}


