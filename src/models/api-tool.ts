/* eslint-disable @typescript-eslint/no-explicit-any */
import { type BasePageResponse, type BaseResponse } from './base'

// 获取自定义API插件接口响应
export type GetApiToolProviderWithPageResponse = BasePageResponse<{
  id: string
  name: string
  description: string
  icon: string
  headers: Array<any>
  tools: Array<any>
  created_at: number
}>

// 新增自定义API插件接口响应
export type CreateApiToolProviderRequest = {
  name: string
  icon: string
  openapi_schema: string
  headers: Array<any>
}

// 更新自定义API插件接口响应
export type UpdateApiToolProviderRequest = {
  name: string
  icon: string
  openapi_schema: string
  headers: Array<any>
}

// 获取自定义API工具提供者响应结构体
export type GetApiToolProviderResponse = BaseResponse<{
  id: string
  icon: string
  name: string
  openapi_schema: string
  headers: Array<any>
  created_at: number
}>

// 获取自定义API工具详情
export type GetApiToolResponse = BaseResponse<{
  id: string
  name: string
  description: string
  provider: {
    id: string
    name: string
    icon: string
    headers: { key: string; value: string }[]
    description: string
  }
  inputs: {
    type: string
    name: string
    required: boolean
    description: string
  }[]
}>

export type TypeMapType = {
  string: string
  integer: string
  float: string
  boolean: string
}
