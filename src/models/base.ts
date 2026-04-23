// 基础响应数据格式
export type BaseResponse<T> = {
  code: string | number
  data: T
  message: string
}

// 基础分页数据结构
export type BasePaginatorRequest = { current_page: number; page_size: number }

// 基础分页响应数据
export type BasePageResponse<T> = BaseResponse<{
  list: T[]
  paginator: {
    total_page: number
    current_page: number
    total_record: number
    page_size: number
  }
}>
