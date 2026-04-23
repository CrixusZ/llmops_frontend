import { get, post } from '@/utils/request'
import {
  type GetApiToolProviderWithPageResponse,
  type CreateApiToolProviderRequest,
  type UpdateApiToolProviderRequest,
  type GetApiToolProviderResponse,
  type GetApiToolResponse,
} from '@/models/api-tool'
import type { BaseResponse } from '@/models/base'

// 获取自定义API列表分页数据
export const getApiToolProvidersWithPage = async (
  current_page: number = 1,
  page_size: number = 10,
  search_word: string = '',
) => {
  return get<GetApiToolProviderWithPageResponse>('/api-tools', {
    params: {
      current_page,
      page_size,
      search_word,
    },
  })
}

// 校验OpenAPI Schema数据
export const validateOpenApiSchema = async (openapi_schema: string) => {
  return post<BaseResponse<unknown>>('/api-tools/validate-openapi-schema', {
    body: {
      openapi_schema,
    },
  })
}

// 创建自定义API工具提供者
export const createApiToolProvider = (req: CreateApiToolProviderRequest) => {
  return post<BaseResponse<unknown>>('/api-tools', {
    body: req,
  })
}

// 删除自定义API工具提供者
export const deleteApiToolProvider = (provider_id: string) => {
  return post<BaseResponse<unknown>>(`/api-tools/${provider_id}/delete`)
}

// 更新自定义API工具提供者
export const updateApiToolProvider = (provider_id: string, req: UpdateApiToolProviderRequest) => {
  return post<BaseResponse<unknown>>(`/api-tools/${provider_id}`, {
    body: req,
  })
}

// 获取自定义API工具提供者详情
export const getApiToolProvider = (provider_id: string) => {
  return get<GetApiToolProviderResponse>(`/api-tools/${provider_id}`)
}

// 获取API工具详情信息
export const getApiTool = (provider_id: string, tool_name: string) => {
  return get<GetApiToolResponse>(`/api-tools/${provider_id}/tools/${tool_name}`)
}
