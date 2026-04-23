<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { useRoute } from 'vue-router'
import { reactive, ref, onUnmounted } from 'vue'
import { Message, type Form } from '@arco-design/web-vue'
import { unescapeString } from '@/utils/helper'
import { createDocument, getDocumentsStatus } from '@/services/dataset'
import { uploadFile } from '@/services/upload-file'

// 页面基础数据，定时器，路由，当前步骤数，表单信息
let timer: any = null
let batch = ''
let fetchCount = 0
const currentStep = ref(1)
const route = useRoute()
const createDocumentForm = reactive<any>({
  file_list: [],
  process_type: 'automatic',
  rule: {
    separators: ['\\n'],
    chunk_size: 500,
    chunk_overlap: 50,
    pre_process_rules: [],
  },
})
const customRuleFormRef = ref<InstanceType<typeof Form>>()
const createDocumensLoading = ref(false)
const documents = reactive<Array<any>>([])

const nextStep = async () => {
  // 判断当前处理的步骤并执行不同操作
  if (currentStep.value === 1) {
    // 上传文件
    if (createDocumentForm.file_list.length === 0) {
      Message.error('请上传需要添加到知识库的文件')
      return
    }
    const isUploaded = createDocumentForm.file_list.every(
      (fileItem: any) => fileItem.response?.data?.id,
    )
    if (!isUploaded) {
      Message.warning('文件上传中，请稍等')
      return
    }
    currentStep.value++
  } else {
    // 分段设置
    if (createDocumentForm.process_type === 'custom') {
      const errors = await customRuleFormRef.value?.validate()
      if (errors) return
    }
    // 检验成功或者自动规则，执行下一步
    try {
      createDocumensLoading.value = true
      const req: any = {
        upload_file_ids: createDocumentForm.file_list.map(
          (fileItem: any) => fileItem?.response?.data?.id,
        ),
        process_type: createDocumentForm.process_type,
      }
      // 处理类型为自定义，则需要添自定义规则
      if (createDocumentForm.process_type === 'custom') {
        req.rule = {
          pre_process_rules: [
            {
              id: 'remove_extra_space',
              enabled: createDocumentForm.rule.pre_process_rules.includes('remove_extra_space'),
            },
            {
              id: 'remove_url_and_email',
              enabled: createDocumentForm.rule.pre_process_rules.includes('remove_url_and_email'),
            },
          ],
          segment: {
            separators: createDocumentForm.rule.separators.map((separtor: string) =>
              unescapeString(separtor),
            ),
            chunk_size: createDocumentForm.rule.chunk_size,
            chunk_overlap: createDocumentForm.rule.chunk_overlap,
          },
        }
      }
      const resp = await createDocument(route.params?.dataset_id as string, req)
      batch = resp.data.batch

      // 先调用一次获取文档状态，然后创建定时器
      await fetchDocumentsStatus()
      startTimer()

      // 创建文档预处理成功，步骤+1
      currentStep.value++
    } finally {
      createDocumensLoading.value = false
    }
  }
}

// 获取文档状态数据函数
const fetchDocumentsStatus = async () => {
  // 调用接口获取文档状态数据
  fetchCount++
  const resp = await getDocumentsStatus(route.params?.dataset_id as string, batch)
  const data = resp.data

  // 同步文档状态信息
  documents.splice(0, documents.length, ...data)

  // 如果请求次数超过限制，停止
  if (fetchCount >= 30) stopTimer()

  // 文档出来完成(涵盖出来完成+错误)，停止计时器
  const isCompleted = data.every(
    (document: any) => document.status === 'completed' || document.status === 'error',
  )
  if (isCompleted) stopTimer()
}

// 开始定时器函数
const startTimer = () => (timer = setInterval(fetchDocumentsStatus, 5000))

// 停止定时器函数
const stopTimer = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

// 页面卸载停止定时器
onUnmounted(() => {
  stopTimer()
})
</script>

<template>
  <div class="p-6">
    <!-- 回退按钮与标题 -->
    <div class="flex items-center mb-6 gap-4">
      <!-- 左侧回退按钮 -->
      <router-link
        :to="{
          name: 'space-datasets-documents-list',
          params: { dataset_id: route.params?.dataset_id as string },
        }"
      >
        <a-button size="mini" type="text" class="!text-gray-700">
          <template #icon>
            <icon-left />
          </template>
        </a-button>
      </router-link>
      <div class="text-lg font-bold text-gray-700">添加文件</div>
    </div>
    <!-- 步骤条 -->
    <div class="w-[520px] mx-auto">
      <a-steps :current="currentStep">
        <a-step title="上传" />
        <a-step title="分段设置" />
        <a-step title="数据处理" />
      </a-steps>
    </div>
    <!-- 步骤条页面 -->
    <div class="min-h-[calc(100vh-160px)] p-[48px]">
      <!-- 上传页面 -->
      <div v-if="currentStep === 1">
        <a-upload
          v-model:file-list="createDocumentForm.file_list"
          draggable
          accept=".doc,.docx,.pdf,.txt,.md,.markdown"
          :limit="10"
          multiple
          tip="支持PDF,TXT,DOC,DOCX,MD,最多可上传10个文件,每个文件的大小不超过10MB"
          :custom-request="
            async (option: any) => {
              const { fileItem, onSuccess } = option

              const resp = await uploadFile(fileItem.file)
              onSuccess(resp)
            }
          "
        />
      </div>
      <!-- 分段设置页面 -->
      <div v-else-if="currentStep === 2">
        <!-- 自动分段与清洗 -->
        <div
          :class="`px-5 py-4 bg-white rounded-lg border cursor-pointer mb-4 hover:border-blue-700 ${createDocumentForm.process_type === 'automatic' ? 'border-blue-700' : ''}`"
          @click="createDocumentForm.process_type = 'automatic'"
        >
          <div class="font-bold text-gray-700 mb-2">自动分段与清洗</div>
          <div class="text-gray-500">自动分段与预处理规则</div>
        </div>
        <!-- 自定义 -->
        <div
          :class="`px-5 py-4 bg-white rounded-lg border cursor-pointer hover:border-blue-700 ${createDocumentForm.process_type === 'custom' ? 'border-blue-700' : ''} `"
          @click="createDocumentForm.process_type = 'custom'"
        >
          <div class="font-bold text-gray-700 mb-2">自定义</div>
          <div class="text-gray-500">自定义分段规则，分段长度与预处理规则</div>
          <!-- 自定义表单 -->
          <div v-if="createDocumentForm.process_type === 'custom'">
            <a-divider />
            <a-form :model="createDocumentForm.rule" ref="customRuleFormRef" layout="vertical">
              <a-form-item
                field="separators"
                label="分段标识符"
                required
                asterisk-position="end"
                :rules="[
                  {
                    required: true,
                    Message: '分段标识符不能为空',
                  },
                ]"
              >
                <a-input-tag
                  v-model:model-value="createDocumentForm.rule.separators"
                  placeholder="请输入分段标识符,按下Enter结束"
                />
              </a-form-item>
              <a-form-item
                field="separators"
                label="分段最大长度"
                required
                asterisk-position="end"
                :rules="[
                  {
                    required: true,
                    Message: '分段最大长度不能为空',
                  },
                ]"
              >
                <a-input-number
                  v-model:model-value="createDocumentForm.rule.chuck_size"
                  :min="100"
                  :max="1000"
                  :step="1"
                  :default-value="500"
                  placeholder="请输入100-1000的数字"
                />
              </a-form-item>
              <a-form-item
                field="chuck_overlap"
                label="块重叠数"
                required
                asterisk-position="end"
                :rules="[
                  {
                    required: true,
                    Message: '块重叠大小不能为空',
                  },
                ]"
              >
                <a-input-number
                  v-model:model-value="createDocumentForm.rule.chuck_overlap"
                  :min="0"
                  :max="500"
                  :step="1"
                  :default-value="50"
                  placeholder="请输入0-500的数字"
                />
              </a-form-item>
              <a-form-item label="文本预处理规则" field="pre_process_rules">
                <a-checkbox-group
                  direction="vertical"
                  v-model:model-value="createDocumentForm.rule.pre_process_rules"
                >
                  <a-checkbox value="remove_extra_space">替换连续的空格，换行符和制表符</a-checkbox>
                  <a-checkbox value="remove_url_and_email">删除所有 URL 和电子邮件</a-checkbox>
                </a-checkbox-group>
              </a-form-item>
            </a-form>
          </div>
        </div>
      </div>
      <!-- 数据处理页面 -->
      <div v-else>
        <!-- 数据处理状态提示 -->
        <div class="text-gray-900 mb-4 text-base">服务证在处理中</div>
        <div class="flex flex-col gap-2">
          <div
            v-for="document in documents"
            :key="document.id"
            class="flex items-center justify-between px-4 py-3 bg-white rounded-lg border"
          >
            <!-- 左侧文件信息 -->
            <div class="flex items-center gap-2.5">
              <a-avatar shape="square" class="!bg-blue-700" :size="32">
                <icon-file />
              </a-avatar>
              <div class="">
                <div class="text-gray-700">{{ document.name }}</div>
                <div class="text-gray-500">{{ (document.size / 1024).toFixed(2) }}KB</div>
              </div>
            </div>
            <!-- 处理百分比 -->
            <div v-if="document.segment_count === 0" class="text-gray-500">0.00%</div>
            <div v-else-if="document.status === 'error'">处理出错</div>
            <div v-else-if="document.status === 'completed'" class="">处理完成</div>
            <div v-else class="text-gray-500">
              {{ ((document.completed_segment_count / document.segment_count) * 100).toFixed(2) }}%
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 按钮：上一步下一步 -->
    <div class="flex items-center justify-between px-[48px]">
      <div></div>
      <div class="flex items-center gap-2">
        <a-button
          v-if="currentStep === 2"
          class="!rounded-lg"
          @click="
            () => {
              if (currentStep > 1) currentStep--
            }
          "
        >
          上一步
        </a-button>
        <a-button
          v-if="currentStep <= 2"
          type="primary"
          class="!rounded-lg"
          :loading="createDocumensLoading"
          @click="
            () => {
              nextStep()
            }
          "
        >
          下一步
        </a-button>
        <!-- 数据处理页面显示的内容 -->
        <div v-if="currentStep === 3" class="flex items-center gap-2">
          <div class="text-gray-500">点击确认不影响数据湖出来，处理完毕后可进行引用</div>
          <router-link
            :to="{
              name: 'space-datasets-documents-list',
              params: { dataset_id: route.params?.dataset_id as string },
            }"
          >
            <a-button type="primary" class="!rounded-lg">确定</a-button>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
