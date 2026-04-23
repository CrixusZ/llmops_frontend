<script setup lang="ts">
import { onMounted, reactive, ref, computed } from 'vue'
import moment from 'moment'
import { getCategories, getBuiltinTools } from '@/services/builtin-tool'
import { apiPrefix } from '@/config'

interface ToolItem {
  name: string
  description: string
  label: string
  inputs: Array<{
    name: string
    type: string
    required: boolean
    description: string
  }>
}
interface CategoryItem {
  category: string | number
  name: string
  icon: string
}
interface ProviderItem {
  name: string
  tools: Array<ToolItem>
  created_at: number
  label: string
  [key: string]: unknown
}

const categories = reactive<Array<CategoryItem>>([])
const providers = reactive<Array<ProviderItem>>([])
const loading = ref<boolean>(false)
const category = ref<string | number>('all')
const search_word = ref<string>('')
const showIdx = ref<number>(-1)
const filterProviders = computed(() => {
  return providers.filter((item) => {
    const matchCategory = category.value === 'all' || item.category === category.value
    const matchSearch =
      search_word.value === '' || item.label.toLowerCase().includes(search_word.value)

    return matchCategory && matchSearch
  })
})

onMounted(async () => {
  const resp = await getCategories()
  // Object.assign(categories, resp.data)
  categories.push(...resp.data)
})
onMounted(async () => {
  try {
    loading.value = true
    const resp = await getBuiltinTools()
    providers.push(...(resp.data as unknown as Array<ProviderItem>))
    // Object.assign(providers, resp.data)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <a-spin class="block h-full w-full" :loading="loading">
    <div class="p-6 flex flex-col">
      <!-- 顶层标题+创建那妞 -->
      <div class="flex items-center justify-between mb-6">
        <!-- 左侧标题 -->
        <div class="flex items-center gap-2">
          <a-avatar :size="32" class="!bg-blue-700">
            <icon-common :size="18" />
          </a-avatar>
          <div class="text-lg font-medium text-gray-900">插件广场</div>
        </div>
        <!-- 创建按钮 -->
        <router-link :to="{ name: 'space-tools-list', query: { create_type: 'tool' } }">
          <a-button type="primary" class="rounded-lg">创建自定义插件</a-button>
        </router-link>
      </div>
      <!-- 插件分类+搜索框 -->
      <div class="flex items-center justify-between mb-6">
        <!-- 左侧分类 -->
        <div class="flex items-center">
          <a-button
            :type="category === 'all' ? 'secondary' : 'text'"
            class="rounded-lg !text-gray-700 px-3"
            @click="category = 'all'"
            >全部</a-button
          >
          <a-button
            v-for="item in categories"
            :key="item.category"
            :type="category === item.category ? 'secondary' : 'text'"
            class="rounded-lg !text-gray-700 px-3"
            @click="category = item.category"
          >
            {{ item.name }}
          </a-button>
        </div>
        <!-- 右侧搜索 -->
        <a-input-search
          v-model="search_word"
          placeholder="请输入插件名称"
          class="!w-[240px] bg-white rounded-lg border-gray-300"
        />
      </div>
      <!-- 底部插件列表 -->
      <a-row :gutter="[20, 20]" class="flex-1">
        <!-- 有数据 -->
        <a-col v-for="(provider, idx) in filterProviders" :key="provider.name" :span="6">
          <a-card hoverable class="cursor-pointer rounded-lg" @click="showIdx = idx">
            <!-- 顶部供应商名称 -->
            <div class="flex items-center gap-3 mb-3">
              <!-- 左侧图标 -->
              <a-avatar :size="40" shape="square" :style="{ backgroundColor: provider.background }">
                <img
                  :src="`${apiPrefix}/builtin-tools/${provider.name}/icon`"
                  :alt="provider.name"
                />
              </a-avatar>
              <!-- 右侧工具箱 -->
              <div class="flex flex-col">
                <div class="text-base text-gray-900 font-bold">{{ provider.label }}</div>
                <div class="text-xs text-gray-500 line-clamp-1">
                  供应商 {{ provider.name }} {{ provider.tools.length }} 插件
                </div>
              </div>
            </div>
            <!-- 提供商的描述信息 -->
            <div class="leading-[18px] text-gray-500 mb-2">
              {{ provider.description }}
            </div>
            <!-- 提供商的发布信息 -->
            <div class="flex items-center gap-1.5">
              <a-avatar :size="18" class="!bg-blue-700">
                <icon-user />
              </a-avatar>
              <div class="text-xs text-gray-400">
                >Crixus 发布时间 {{ moment(provider.created_at).format('YYYY-MM-DD HH:mm:ss') }}
              </div>
            </div>
          </a-card>
        </a-col>
        <!-- 无数据 -->
        <a-col v-if="filterProviders.length === 0" :span="24">
          <a-empty
            description="没有可用的内置插件"
            class="h-[400px] flex flex-col items-center justify-center"
          />
        </a-col>
      </a-row>
      <!-- 卡片抽屉 -->
      <a-drawer
        :visible="showIdx != -1"
        :width="350"
        :footer="false"
        title="工具详情"
        :drawer-style="{ background: '#F9FAFB' }"
        @cancel="showIdx = -1"
      >
        <div v-if="showIdx != -1">
          <!-- 顶部供应商名称 -->
          <div class="flex items-center gap-3 mb-3">
            <!-- 左侧图标 -->
            <a-avatar
              :size="40"
              shape="square"
              :style="{ backgroundColor: filterProviders[showIdx].background }"
            >
              <img
                :src="`${apiPrefix}/builtin-tools/${filterProviders[showIdx].name}/icon`"
                :alt="filterProviders[showIdx].name"
              />
            </a-avatar>
            <!-- 右侧工具箱 -->
            <div class="flex flex-col">
              <div class="text-base text-gray-900 font-bold">
                {{ filterProviders[showIdx].label }}
              </div>
              <div class="text-xs text-gray-500 line-clamp-1">
                供应商 {{ filterProviders[showIdx].name }}
                {{ filterProviders[showIdx].tools.length }} 插件
              </div>
            </div>
          </div>
          <!-- 提供商的描述信息 -->
          <div class="leading-[18px] text-gray-500 h-[72px] line-clamp-4 mb-2">
            {{ filterProviders[showIdx].description }}
          </div>
          <hr class="my-4" />
          <!-- 提供者工具 -->
          <div class="flex flex-col gap-2">
            <div class="text-xs text-gray-500">
              包含 {{ filterProviders[showIdx].tools.length }} 个工具
            </div>
            <!-- 工具列表 -->
            <a-card
              v-for="tool in filterProviders[showIdx].tools"
              :key="tool.name"
              class="cursor-pointer flex flex-col !rounded-xl"
            >
              <div class="font-bold text-gray-900 mb-2">{{ tool.label }}</div>
              <div class="text-gray-500 text-xs">{{ tool.description }}</div>
              <div v-if="tool.inputs.length > 0">
                <div class="flex items-center gap-2 my-4">
                  <div class="text-xs font-bold text-gray-500">参数</div>
                  <hr class="flex-1" />
                </div>
                <!-- 参数列表 -->
                <div class="flex flex-col gap-4">
                  <div v-for="input in tool.inputs" :key="input.name" class="flex flex-col gap-2">
                    <div class="flex items-center gap-2 text-xs">
                      <div class="text-gray-900 font-bold">{{ input.name }}</div>
                      <div class="text-gray-500">{{ input.type }}</div>
                      <div v-if="input.required" class="text-red-700">必填</div>
                    </div>
                    <div class="text-xs text-gray-500">{{ input.description }}</div>
                  </div>
                </div>
              </div>
            </a-card>
          </div>
        </div>
      </a-drawer>
    </div>
  </a-spin>
</template>

<style scoped></style>
