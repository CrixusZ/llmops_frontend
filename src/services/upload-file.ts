import { upload } from '@/utils/request'
import { type UploadImageResponse, type UploadFileResponse } from '@/models/upload-file'

// 上传图片服务
export const uploadImage = (image: File) => {
  // 1.构建表单并添加图片数据
  const formData = new FormData()
  formData.append('file', image)

  // 2.调用上传接口
  return upload<UploadImageResponse>('/upload-files/image', {
    data: formData,
  })
}

export const uploadFile = (file: File) => {
  // 1.构建表单并添加图片数据
  const formData = new FormData()
  formData.append('file', file)

  // 2.调用上传接口
  return upload<UploadFileResponse>('/upload-files/file', {
    data: formData,
  })
}
