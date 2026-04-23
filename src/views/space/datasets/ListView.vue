<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import {
  useGetDatasetsWithPage,
  useDeleteDataset,
  useCreateOrUpdateDataset,
} from '@/hooks/use-dataset'
import moment from 'moment'
import { getDatasetDetail } from '@/services/dataset'
import { type ValidatedError } from '@arco-design/web-vue'
import { uploadImage } from '@/services/upload-file'

const props = defineProps({
  createType: {
    type: String,
    required: true,
  },
})
const emits = defineEmits(['update:create-type'])
const { loading, datasets, paginator, loadDatasets } = useGetDatasetsWithPage()
const { handleDeleteDataset } = useDeleteDataset()
const {
  loading: submitLoading,
  form,
  formRef,
  showUpdateModal,
  updateShowUpdateModal,
  saveDateset,
} = useCreateOrUpdateDataset()
let updataDatasetID = ''

const handleScroll = async (e: UIEvent) => {
  // 获取滚动距离，可滚动的最大距离，客户端/浏览器窗口的高度
  const { scrollTop, scrollHeight, clientHeight } = e.target as HTMLElement
  console.log(scrollTop, scrollHeight, clientHeight)

  // 判断是否滑到底部
  if (scrollTop + clientHeight >= scrollHeight - 10) {
    if (!loading.value) {
      return
    }
    await loadDatasets(false)
  }
}

const handleUpdate = (dataset_id: string) => {
  updateShowUpdateModal(true, async () => {
    const resp = await getDatasetDetail(dataset_id)
    const data = resp.data
    updataDatasetID = dataset_id

    // 更新表单数据
    formRef.value?.resetFields()
    form.fileList = [{ uid: '1', name: '知识库图标', url: data.icon }]
    form.icon = data.icon
    form.name = data.name
    form.description = data.description
  })
}

const handleCancel = () => {
  updateShowUpdateModal(false, async () => {
    // 重置表单数据
    updataDatasetID = ''
    formRef.value?.resetFields()

    // 2.隐藏模态窗
    emits('update:create-type', '')
  })
}

const handleSubmit = async ({
  errors,
}: {
  errors: Record<string, ValidatedError> | undefined | null | false
}) => {
  // 1.表单验证
  if (errors) return

  // 2.提交表单
  await saveDateset(updataDatasetID)

  // 3.关闭模态窗
  handleCancel()
  await loadDatasets(true)
}
</script>

<template>
  <a-spin
    :loading="loading"
    class="block h-full w-full scrollbar-w-none overflow-scroll"
    @scroll="handleScroll"
  >
    <!-- 底部知识库列表 -->
    <a-row :gutter="[20, 20]" class="flex-1">
      <!-- 有数据 -->
      <a-col v-for="dataset in datasets" :key="dataset.id" :span="6">
        <a-card hoverable class="cursor-pointer rounded-lg">
          <!-- 顶部知识库名称 -->
          <div class="flex items-center gap-3 mb-3">
            <!-- 左侧图标 -->
            <a-avatar :size="40" shape="square" :image-url="dataset.icon" />
            <!-- 右侧知识库 -->
            <div class="flex flex-1 justify-between">
              <div class="flex flex-col">
                <router-link
                  :to="{
                    name: 'space-datasets-documents-list',
                    params: { dataset_id: dataset.id },
                  }"
                  class="text-base text-gray-900 font-bold"
                  >{{ dataset.name }}</router-link
                >
                <div class="text-xs text-gray-500 line-clamp-1">
                  {{ dataset.document_count }} 文档 .
                  {{ Math.round(dataset.character_count / 1000) }} 千字符 .
                  {{ dataset.related_app_count }} 关联应用
                </div>
              </div>
              <!-- 操作菜单 -->
              <a-dropdown position="br">
                <a-button type="text" size="small" class="rounded-lg !text-gray-700">
                  <template #icon>
                    <icon-more />
                  </template>
                </a-button>
                <template #content>
                  <a-doption @click="() => handleUpdate(dataset.id)">设置</a-doption>
                  <a-doption
                    class="!text-red-500"
                    @click="() => handleDeleteDataset(dataset.id, () => loadDatasets(true))"
                    >删除</a-doption
                  >
                </template>
              </a-dropdown>
            </div>
          </div>
          <!-- 知识库的描述信息 -->
          <div class="leading-[18px] text-gray-500 mb-2 w-[100%] line-clamp-2 h-[36px]">
            {{ dataset.description }}
          </div>
          <!-- 知识库的归属者信息 -->
          <div class="flex items-center gap-1.5">
            <a-avatar :size="18" class="!bg-blue-700">
              <icon-user />
            </a-avatar>
            <div class="text-xs text-gray-400">
              曾嘉昊 最近编辑 {{ moment(dataset.createdAt).format('YYYY-MM-DD HH:mm:ss') }}
            </div>
          </div>
        </a-card>
      </a-col>
      <!-- 无数据 -->
      <a-col v-if="datasets.length === 0" :span="24">
        <a-empty
          description="没有可用的知识库"
          class="h-[400px] flex flex-col items-center justify-center"
        />
      </a-col>
    </a-row>
    <!-- 加载器 -->
    <a-row v-if="paginator.total_page >= 2">
      <!-- 加载数据中 -->
      <a-col v-if="paginator.current_page <= paginator.total_page" :span="24" align="center">
        <a-space class="my-4">
          <a-spin />
          <div class="text-gray-400">加载中</div>
        </a-space>
      </a-col>
      <!-- 数据加载完成 -->
      <a-col v-else :span="24" align="center">
        <div class="text-gray-400 my-4">数据已加载完成</div>
      </a-col>
    </a-row>
    <!-- 新增修改弹窗 -->
    <a-modal
      :width="520"
      :visible="props.createType === 'dataset' || showUpdateModal"
      hide-title
      :footer="false"
      modal-class="!rounded-xl"
      @cancel="handleCancel"
    >
      <!-- 顶部标题 -->
      <div class="flex items-center justify-between">
        <div class="text-lg font-bold text-gray-700">
          {{ props.createType === 'dataset' ? '新增' : '编辑' }}知识库
        </div>
        <a-button @click="handleCancel" type="text" class="!text-gray-700" size="small">
          <template #icon>
            <icon-close />
          </template>
        </a-button>
      </div>
      <!-- 表单 -->
      <div class="pt-6">
        <a-form ref="formRef" :model="form" @submit="handleSubmit" layout="vertical">
          <a-form-item
            field="fileList"
            hide-label
            :rules="[{ required: true, message: '请上传知识库图标' }]"
          >
            <a-upload
              :limit="1"
              list-type="picture-card"
              accept="image/png, image/jpeg, image/jpg"
              class="!w-auto mx-auto"
              image-preview
              v-model:file-list="form.fileList"
              :custom-request="
                async (option: any) => {
                  const { fileItem, onSuccess, onError, uid } = option
                  const resp = await uploadImage(fileItem.file)
                  form.icon = resp.data.image_url
                  form.fileList = [
                    {
                      uid, // 保留上传文件的唯一标识
                      name: fileItem.name,
                      status: 'done',
                      url: resp.data.image_url, // 预览图片的地址
                    },
                  ]
                  onSuccess(resp)
                }
              "
              :on-before-remove="
                () => {
                  form.icon = ''
                  return true
                }
              "
            />
          </a-form-item>
          <a-form-item
            label="知识库名称"
            field="name"
            asterisk-position="end"
            :rules="[{ required: true, message: '请输入知识库名称' }]"
          >
            <a-input
              v-model="form.name"
              placeholder="请输入知识库名称,确保名称含义清晰"
              show-word-limit
              :max-length="60"
            />
          </a-form-item>
          <a-form-item label="知识库描述" field="description" asterisk-position="end">
            <a-textarea
              v-model="form.description"
              :auto-size="{ minRows: 4, maxRows: 6 }"
              placeholder="请输入知识库内容的描述"
            />
          </a-form-item>
          <div class="flex items-center justify-between">
            <div class=""></div>
            <a-space :size="16">
              <a-button class="rounded-lg" @click="handleCancel">取消</a-button>
              <a-button
                :loading="submitLoading"
                type="primary"
                html-type="submit"
                class="rounded-lg"
                >保存</a-button
              >
            </a-space>
          </div>
        </a-form>
      </div>
    </a-modal>
  </a-spin>
</template>

<style scoped></style>
