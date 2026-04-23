/* eslint-disable @typescript-eslint/no-explicit-any */
import { get, post } from '@/utils/request'
import {
  type GetDatasetsWithPageResp,
  type CreateDatasetReq,
  type UpdateDatasetReq,
  type GetDatasetDetailResp,
  type GetDocumentsWithPageReq,
  type GetDocumentsWithPageResp,
  type GetDocumentDetailResp,
  type HitRequest,
  type HitResponse,
  type GetDatasetQueriesResp,
  type CreateDocumentsReq,
  type CreateDocumentsResp,
  type GetDocumentBatchResp,
  type GetSegmentsWithPageReq,
  type GetSegmentsWithPageResp,
  type CreateSegmentReq,
  type UpdateSegmentReq,
  type GetSegmentResp,
} from '@/models/dataset'

import { type BaseResponse } from '@/models/base'

// 获取知识库分页列表数据
export const getDatasetsWithPage = (
  current_page: number = 1,
  page_size: number = 20,
  search_word: string = '',
) => {
  return get<GetDatasetsWithPageResp>(`/dataset`, {
    params: {
      current_page,
      page_size,
      search_word,
    },
  })
}

// 新增知识库
export const createDataset = (req: CreateDatasetReq) => {
  return post<BaseResponse<any>>(`/dataset`, {
    body: req,
  })
}

// 更新知识库
export const updateDataset = (dataset_id: string, req: UpdateDatasetReq) => {
  return post<BaseResponse<any>>(`/dataset/${dataset_id}`, {
    body: req,
  })
}

// 删除知识库
export const deleteDataset = (dataset_id: string) => {
  return post<BaseResponse<any>>(`/dataset/${dataset_id}/delete`)
}

// 获取知识库详情
export const getDatasetDetail = (dataset_id: string) => {
  return get<GetDatasetDetailResp>(`/dataset/${dataset_id}`)
}

// 获取文档分页类别数据
export const getDocumentsWtihPage = (
  dataset_id: string,
  req: GetDocumentsWithPageReq = {
    current_page: 1,
    page_size: 20,
    search_word: '',
  },
) => {
  return get<GetDocumentsWithPageResp>(`/dataset/${dataset_id}/documents`, {
    params: req,
  })
}

// 获取指定文档详情
export const getDocunmentDetail = (dataset_id: string, document_id: string) => {
  return get<GetDocumentDetailResp>(`/dataset/${dataset_id}/documents/${document_id}`)
}

// 更新指定文档的启用状态
export const updateDocumentEnabled = (
  dataset_id: string,
  document_id: string,
  enabled: boolean,
) => {
  return post<BaseResponse<any>>(`/dataset/${dataset_id}/documents/${document_id}/enabled`, {
    body: {
      enabled,
    },
  })
}

// 删除指定文档
export const deleteDocument = (dataset_id: string, document_id: string) => {
  return post<BaseResponse<any>>(`/dataset/${dataset_id}/documents/${document_id}/delete`)
}

// 更新文档名字
export const updateDocumentName = (dataset_id: string, document_id: string, name: string) => {
  return post<BaseResponse<any>>(`/dataset/${dataset_id}/documents/${document_id}/name`, {
    body: {
      name,
    },
  })
}

// 知识库召回测试
export const hit = (dataset_id: string, req: HitRequest) => {
  return post<HitResponse>(`/dataset/${dataset_id}/hit`, {
    body: req,
  })
}

// 最近查询记录
export const getDatasetQueries = (dataset_id: string) => {
  return get<GetDatasetQueriesResp>(`/dataset/${dataset_id}/queries`)
}

// 上传文档到知识库
export const createDocument = (dataset_id: string, req: CreateDocumentsReq) => {
  return post<CreateDocumentsResp>(`/dataset/${dataset_id}/documents`, {
    body: req,
  })
}

export const getDocumentsStatus = (dataset_id: string, batch: string) => {
  return get<GetDocumentBatchResp>(`/dataset/${dataset_id}/documents/batch/${batch}`)
}

// 获取指定文档片段列表
export const getSegmentsWithPage = (
  dataset_id: string,
  document_id: string,
  req: GetSegmentsWithPageReq,
) => {
  return get<GetSegmentsWithPageResp>(`/dataset/${dataset_id}/documents/${document_id}/segments`, {
    params: req,
  })
}

// 新增文档片段信息
export const createSegment = (dataset_id: string, document_id: string, req: CreateSegmentReq) => {
  return post<BaseResponse<any>>(`/dataset/${dataset_id}/documents/${document_id}/segments`, {
    body: req,
  })
}

// 删除指定文档片段信息
export const deleteSegment = (dataset_id: string, document_id: string, segment_id: string) => {
  return post<BaseResponse<any>>(
    `/dataset/${dataset_id}/documents/${document_id}/segments/${segment_id}/delete`,
  )
}

// 更新指定文档片段信息
export const updateSegment = (
  dataset_id: string,
  document_id: string,
  segment_id: string,
  req: UpdateSegmentReq,
) => {
  return post<BaseResponse<any>>(
    `/dataset/${dataset_id}/documents/${document_id}/segments/${segment_id}`,
    {
      body: req,
    },
  )
}

// 更新文档片段启用状态
export const updateSegmentEnabled = (
  dataset_id: string,
  document_id: string,
  segment_id: string,
  enabled: boolean,
) => {
  return post<BaseResponse<any>>(
    `/dataset/${dataset_id}/documents/${document_id}/segments/${segment_id}/enabled`,
    {
      body: {
        enabled,
      },
    },
  )
}

// 查询文档片段详情
export const getSegment = (dataset_id: string, document_id: string, segment_id: string) => {
  return get<GetSegmentResp>(
    `/dataset/${dataset_id}/documents/${document_id}/segments/${segment_id}`,
  )
}
