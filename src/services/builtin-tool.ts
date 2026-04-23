import { get } from '@/utils/request'
import {
  type GetGategoriesResponse,
  type GetBuiltinToolsResponse,
  type GetBuiltinToolResponse,
} from '@/models/builtin-tool'

// 获取内置分类列表信息
export const getCategories = () => {
  return get<GetGategoriesResponse>('/builtin-tools/categories')
}

// 获取所有内置工具提供者
export const getBuiltinTools = () => {
  return get<GetBuiltinToolsResponse>('/builtin-tools')
}

// 获取内置工具详情
export const getBuiltinTool = (provider_name: string, tool_name: string) => {
  return get<GetBuiltinToolResponse>(`/builtin-tools/${provider_name}/tools/${tool_name}`)
}
