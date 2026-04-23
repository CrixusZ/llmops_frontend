/* eslint-disable @typescript-eslint/no-explicit-any */
import { reactive, ref, onMounted, watch } from 'vue'
import { getDatasetsWithPage } from '@/services/dataset'
import { useRoute } from 'vue-router'
import { Message, Modal, Form } from '@arco-design/web-vue'
import {
  deleteDataset,
  createDataset,
  updateDataset,
  getDocumentsWtihPage,
  getDatasetDetail,
  deleteDocument,
  updateDocumentEnabled,
  getDocunmentDetail,
  getSegmentsWithPage,
  deleteSegment,
  updateSegmentEnabled,
} from '@/services/dataset'
import { type uploadFileType } from '@/models/upload-file'

export const useGetDatasetsWithPage = () => {
  const loading = ref(false)
  const route = useRoute()
  const datasets = reactive<Array<any>>([])
  const defaultPaginator = {
    current_page: 1,
    page_size: 20,
    total_page: 0,
    total_record: 0,
  }
  const paginator = reactive({ ...defaultPaginator })

  // 定义加载数据的函数
  const loadDatasets = async (init: boolean = false) => {
    // 判断是否是初始化，如果是则先初始化分页器
    if (init) {
      initPaginator()
    } else if (paginator.current_page >= paginator.total_page) {
      return
    }

    // 2.加载更多数据
    try {
      loading.value = true
      const resp = await getDatasetsWithPage(
        paginator.current_page,
        paginator.page_size,
        String(route.query?.search_word ?? ''),
      )
      const data = resp.data

      // 更新分页器
      updatePaginator(data)

      // 判断是否存在更多数据
      if (paginator.current_page <= paginator.total_page) {
        paginator.current_page += 1
      }

      // 6.追加或者覆盖数据
      if (init) {
        datasets.splice(0, datasets.length, ...data.list)
      } else {
        datasets.push(...data.list)
      }
    } finally {
      loading.value = false
    }
  }

  // 定义初始化分页器函数
  const initPaginator = () => {
    Object.assign(paginator, { ...defaultPaginator })
  }

  // 定义更新分页器函数
  const updatePaginator = (data: any) => {
    paginator.current_page = data.paginator.current_page
    paginator.page_size = data.paginator.page_size
    paginator.total_page = data.paginator.total_page
    paginator.total_record = data.paginator.total_record
  }

  onMounted(async () => {
    await loadDatasets(true)
  })

  watch(
    () => route.query?.search_word,
    async () => {
      // 初始化分页器
      await loadDatasets(true)
    },
  )

  return {
    loading,
    datasets,
    paginator,
    loadDatasets,
  }
}

export const useDeleteDataset = () => {
  const handleDeleteDataset = (dataset_id: string, callback?: () => void) => {
    Modal.warning({
      title: '要删除知识库吗？',
      content:
        '删除知识库后，关联该知识库的应用将无法再使用该知识库，所有的提示配置和文档都将永久删除',
      hideCancel: false,
      onOk: async () => {
        try {
          const resp = await deleteDataset(dataset_id)
          Message.success(resp.message)
        } finally {
          // 调用callback函数指定回调功能
          callback?.()
        }
      },
    })
  }

  return { handleDeleteDataset }
}

export const useCreateOrUpdateDataset = () => {
  // 1.定义新增和更新需要使用的数据
  const loading = ref(false)
  const defaultForm = {
    fileList: [],
    name: '',
    icon: '',
    description: '',
  }
  const form = reactive<{
    fileList: Array<uploadFileType>
    name: string
    icon: string
    description: string
  }>({ ...defaultForm })
  const formRef = ref<InstanceType<typeof Form>>()
  const showUpdateModal = ref(false)

  // 2.定义更新showUpdateModal函数
  const updateShowUpdateModal = (new_value: boolean, callback?: () => void) => {
    showUpdateModal.value = new_value
    callback?.()
  }

  // 3.定义重置表单函数
  const saveDateset = async (dataset_id?: string) => {
    try {
      loading.value = true
      if (dataset_id) {
        const resp = await updateDataset(dataset_id, {
          icon: form.icon,
          name: form.name,
          description: form.description,
        })
        Message.success(resp.message)
      } else {
        const resp = await createDataset({
          icon: form.icon,
          name: form.name,
          description: form.description,
        })
        Message.success(resp.message)
      }
    } finally {
      loading.value = false
    }
  }

  return { loading, form, formRef, showUpdateModal, updateShowUpdateModal, saveDateset }
}

export const useGetDataset = (dataset_id: string) => {
  const loading = ref(false)
  const dataset = reactive<any>({})

  const loadDataset = async (dataset_id: string) => {
    try {
      loading.value = true
      const resp = await getDatasetDetail(dataset_id)
      const data = resp.data
      Object.assign(dataset, { ...data })
    } finally {
      loading.value = false
    }
  }

  onMounted(async () => {
    await loadDataset(dataset_id)
  })

  return { loading, dataset, loadDataset }
}

export const useGetDocumentsWithPage = (dataset_id: string) => {
  const loading = ref(false)
  const route = useRoute()
  const documents = reactive<Array<any>>([])
  const defaultPaginator = {
    current_page: 1,
    page_size: 20,
    total_page: 0,
    total_record: 0,
  }
  const paginator = reactive({ ...defaultPaginator })

  const loadDocuments = async (init: boolean = false) => {
    if (!init && paginator.current_page >= paginator.total_page) return

    try {
      loading.value = true
      const resp = await getDocumentsWtihPage(dataset_id, {
        current_page: route.query?.current_page ? Number(route.query?.current_page) : 1,
        page_size: route.query?.page_size ? Number(route.query?.page_size) : 20,
        search_word: route.query?.search_word ? String(route.query?.search_word) : '',
      })
      const data = resp.data
      updatePaginator(data)

      documents.splice(0, documents.length, ...data.list)
    } finally {
      loading.value = false
    }
  }
  const initPaginator = () => {
    Object.assign(paginator, { ...defaultPaginator })
  }

  const updatePaginator = (data: any) => {
    paginator.current_page = data.paginator.current_page
    paginator.page_size = data.paginator.page_size
    paginator.total_page = data.paginator.total_page
    paginator.total_record = data.paginator.total_record
  }

  onMounted(async () => {
    await loadDocuments(true)
  })

  watch(
    () => route.query,
    async (newQuery, oldQuery) => {
      if (newQuery?.search_word !== oldQuery?.search_word) {
        initPaginator()
        await loadDocuments(true)
      } else if (newQuery?.current_page !== oldQuery?.current_page) {
        await loadDocuments()
      }
    },
  )

  return {
    loading,
    documents,
    paginator,
    loadDocuments,
  }
}

export const useDeleteDocument = () => {
  const handleDelete = (dataset_id: string, docunment_id: string, callback?: () => void) => {
    Modal.warning({
      title: '要删除该文档吗？',
      content:
        '删除知识库后，知识库/向量数据库将无法该知识库，如需暂时关闭该文档检索，可以选择禁用功能',
      hideCancel: false,
      onOk: async () => {
        try {
          const resp = await deleteDocument(dataset_id, docunment_id)
          Message.success(resp.message)
        } finally {
          // 调用callback函数指定回调功能
          callback?.()
        }
      },
    })
  }
  return { handleDelete }
}

export const useUpdateDocumentEnabled = () => {
  const handleUpdate = async (
    dataset_id: string,
    docunment_id: string,
    enabled: boolean,
    callback?: () => void,
  ) => {
    try {
      const resp = await updateDocumentEnabled(dataset_id, docunment_id, enabled)
      Message.success(resp.message)
    } finally {
      callback?.()
    }
  }

  return { handleUpdate }
}

export const useGetDocument = (dataset_id: string, docunment_id: string) => {
  const loading = ref(false)
  const document = reactive<any>({})

  const loadDocument = async (dataset_id: string, docunment_id: string) => {
    try {
      loading.value = true
      const resp = await getDocunmentDetail(dataset_id, docunment_id)
      const data = resp.data
      Object.assign(document, { ...data })
    } finally {
      loading.value = false
    }
  }
  onMounted(async () => {
    await loadDocument(dataset_id, docunment_id)
  })

  return { loading, document, loadDocument }
}

export const useGetSegmentsWithPage = (dataset_id: string, docunment_id: string) => {
  const route = useRoute()
  const loading = ref(false)
  const segments = reactive<Array<any>>([])
  const defaultPaginator = {
    current_page: 1,
    page_size: 20,
    total_page: 0,
    total_record: 0,
  }
  const paginator = reactive({ ...defaultPaginator })

  const loadSegments = async (init: boolean = false) => {
    if (init) {
      Object.assign(paginator, { ...defaultPaginator })
    } else if (paginator.current_page >= paginator.total_page) return

    try {
      loading.value = true
      const resp = await getSegmentsWithPage(dataset_id, docunment_id, {
        current_page: paginator.current_page,
        page_size: paginator.page_size,
        search_word: String(route.query?.search_word || ''),
      })
      const data = resp.data
      updatePaginator(data)

      if (paginator.current_page <= paginator.total_page) {
        paginator.current_page += 1
      }
      if (init) {
        segments.splice(0, segments.length, ...data.list)
      } else {
        segments.push(...data.list)
      }
    } finally {
      loading.value = false
    }
  }

  const updatePaginator = (data: any) => {
    paginator.current_page = data.paginator.current_page
    paginator.page_size = data.paginator.page_size
    paginator.total_page = data.paginator.total_page
    paginator.total_record = data.paginator.total_record
  }

  onMounted(async () => {
    await loadSegments(true)
  })

  watch(
    () => route.query?.search_word,
    async () => {
      await loadSegments(true)
    },
  )

  return {
    loading,
    segments,
    paginator,
    loadSegments,
  }
}

export const useDeleteSegment = () => {
  const handleDelete = async (
    dataset_id: string,
    docunment_id: string,
    segment_id: string,
    callback?: () => void,
  ) => {
    Modal.warning({
      title: '要删除该文档片段吗？',
      content:
        '删除文档片段后，该知识库/向量数据库将无法检索到该文档，如需暂时关闭该文档检索，可以选择禁用功能',
      hideCancel: false,
      onOk: async () => {
        try {
          const resp = await deleteSegment(dataset_id, docunment_id, segment_id)
          Message.success(resp.message)
        } finally {
          // 调用callback函数指定回调功能
          callback?.()
        }
      },
    })
  }

  return { handleDelete }
}

export const useUpdateSegmentEnabled = () => {
  const handleUpdate = async (
    dataset_id: string,
    docunment_id: string,
    segment_id: string,
    enabled: boolean,
    callback?: () => void,
  ) => {
    try {
      const resp = await updateSegmentEnabled(dataset_id, docunment_id, segment_id, enabled)
      Message.success(resp.message)
    } finally {
      callback?.()
    }
  }
  return { handleUpdate }
}
