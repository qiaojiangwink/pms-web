import axios from 'axios'
import { getToken } from '@/utils/auth'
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
export function readMeter(meterNumber, householdNumber, meterType) {
  return request({
    url: '/system/meters/read',
    method: 'post',
    data: { meterNumber, householdNumber, meterType }
  })
}

// 写表操作
export function writeMeter(meterNumber, householdNumber, remainingPower, meterType) {
  return request({
    url: '/system/meters/write',
    method: 'post',
    data: { meterNumber, householdNumber, remainingPower, meterType }
  })
}

// 分合闸控制
export function switchControl(meterNumber, householdNumber, switchCommand, meterType) {
  return request({
    url: '/system/meters/switch',
    method: 'post',
    data: { meterNumber, householdNumber, switchCommand, meterType }
  })
}

// 功率设置
export function setPower(meterNumber, householdNumber, powerSetting, meterType) {
  return request({
    url: '/system/meters/power',
    method: 'post',
    data: { meterNumber, householdNumber, powerSetting, meterType }
  })
}

// 多选批量写表
export function multiWriteMeter(meterParams) {
  return request({
    url: '/system/meters/multiWrite',
    method: 'post',
    data: meterParams
  })
}

// 多选批量分合闸
export function multiSwitchControl(switchParams) {
  return request({
    url: '/system/meters/multiSwitch',
    method: 'post',
    data: switchParams
  })
}

// 批量写表（旧版本，保持兼容性）
export function batchWriteMeter(meterNumber, remainingPower, meterType) {
  return request({
    url: '/system/meters/batchWrite',
    method: 'post',
    data: { meterNumber, remainingPower, meterType }
  })
}

// 批量分合闸（旧版本，保持兼容性）

// 乱码清零
export function resetMeterError(meterNumber, meterType) {
  return request({
    url: '/system/meters/resetError',
    method: 'post',
    data: { meterNumber, meterType }
  })
}
export function batchSwitchControl(meterNumber, switchCommand, meterType) {
  return request({
    url: '/system/meters/batchSwitch',
    method: 'post',
    data: { meterNumber, switchCommand, meterType }
  })
}
// 手动同步数据
export function syncData() {
  return request({
    url: '/system/datasync/sync',  // 后端接口地址
    method: 'post',  // 使用POST方法
  });
}

// 下载电表管理模板
export function downloadTemplate() {
  return request({
    url: '/system/meters/downloadTemplate',  // 后端接口地址
    method: 'get',
    responseType: 'blob'  // 确保返回的是文件流
  })
}
// 导入电表数据
export function importMeters(file) {
  const formData = new FormData();
  formData.append('file', file);  // 确保参数名为'file'，与后端@RequestParam("file")对应

  return request({
    url: '/system/meters/import',
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    data: formData,
    responseType: 'text'  // 因为后端返回的是文本
  });
}

// 同步sbinfo数据（252数据库）
export function syncSbinfo() {
  return request({
    url: '/system/meters/syncSbinfo',
    method: 'post'
  });
}

// 同步250数据库sbinfo数据
export function syncSbinfo250() {
  return request({
    url: '/system/meters/syncSbinfo250',
    method: 'post'
  });
}

// 同步电表类型
export function syncMeterCategory() {
  return request({
    url: '/system/meters/syncMeterCategory',
    method: 'post'
  });
}

// 收发器抄表
export function readByTransceiver(meterType) {
  return request({
    url: '/system/meters/transceiverRead',
    method: 'post',
    params: { meterType }
  });
}

// 根据电表类型获取电表号列表
export function getMeterNumbersByMeterType(meterType) {
  return request({
    url: '/system/meters/meterNumbers/' + meterType,
    method: 'get'
  });
}

export function batchWriteImport(data) {
  return request({
    url: '/system/meters/batchWriteImport',
    method: 'post',
    data,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
}

// 批量扣电导入
export function batchDeductImport(formData) {
  return request({
    url: '/system/meters/batchDeductImport',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
}

// 批量补助电导入
export function batchSubsidyImport(formData) {
  return request({
    url: '/system/meters/batchSubsidyImport',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
}
export function downloadBatchWriteTemplate(parentIds) {
  // 直接使用axios避免响应拦截器的干扰
  return axios({
    url: process.env.VUE_APP_BASE_API + '/system/meters/batchWriteTemplate',
    method: 'post',
    data: parentIds,
    responseType: 'blob',
    headers: {
      'Authorization': 'Bearer ' + getToken(),
      'Content-Type': 'application/json;charset=utf-8'
    }
  }).then(response => {
    // 返回完整的响应对象，包括响应头
    return {
      data: response.data,
      headers: response.headers
    };
  });
}

// 插队重写 - 手动触发重试写表失败的记录
export function retryFailedWrites() {
  return request({
    url: '/system/meters/retryFailedWrites',
    method: 'post'
  });
}
