/* eslint-disable @typescript-eslint/no-explicit-any */
import { post } from '@/utils/request'
import { type PasswordLoginResponse } from '@/models/auth'
import { type BaseResponse } from '@/models/base'

// 账号密码登录
export const passwordLogin = (email: string, password: string) => {
  return post<PasswordLoginResponse>('/auth/password_login', {
    body: { email, password },
  })
}

// 退出登录
export const logout = () => {
  return post<BaseResponse<any>>('/auth/logout')
}
