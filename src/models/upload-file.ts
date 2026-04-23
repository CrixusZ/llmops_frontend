import { type BaseResponse } from './base'

// 上传图标响应结构
export type UploadImageResponse = BaseResponse<{
  image_url: string
}>

// 上传文件响应结构
export type UploadFileResponse = BaseResponse<{
  id: string
  account_id: string
  name: string
  key: string
  size: number
  extension: string
  mime_type: string
  created_at: number
  updated_at: number
}>

export type uploadFileType = {
  uid: string
  name: string
  status?: string
  url?: string
  file?: File
}
