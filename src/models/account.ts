import { type BaseResponse } from './base'

// 当前登录账号响应结构
export type GetCurrentUserResponse = BaseResponse<{
  id: string
  name: string
  avatar: string
  email: string
  last_login_at: number
  last_login_ip: string
  created_at: number
}>
