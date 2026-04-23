<script setup lang="ts">
import { Handle, type NodeProps, Position, useVueFlow } from '@vue-flow/core'
import { computed } from 'vue'

const props = defineProps<NodeProps>()
const { findNode } = useVueFlow()

// 🔥 全局拿最新节点（永远实时）
const node = computed(() => findNode(props.id))
// 🔥 最新 data
const data = computed(() => node.value?.data || {})
// 🔥 最新标题
const title = computed(() => data.value.title || '')
// 🔥 最新输入
const inputs = computed(() => data.value.inputs || [])
// 🔥 最新输出
const outputs = computed(() => data.value.outputs || [])
</script>

<template>
  <div
    class="flex flex-col gap-3 rounded-2xl p-3 bg-white border-[2px] border-transparent shadow-sm hover:shadow-md selected-border transition-all w-[360px]"
  >
    <div class="flex items-center gap-2">
      <a-avatar shape="square" :size="24" class="!bg-blue-700 rounded-lg flex-shrink-0">
        <icon-home :size="16" />
      </a-avatar>
      <!-- 🔥 用最新标题 -->
      <div class="text-gray-700 font-semibold">{{ title }}</div>
    </div>

    <div class="flex flex-col items-start bg-gray-100 rounded-lg p-3">
      <div class="w-full flex items-center gap-2 mb-2 text-gray-700 text-xs">
        <div class="w-[180px] flex-shrink-0 flex items-center gap-2 text-gray-700">
          <icon-caret-down />
          <div class="font-semibold">输入数据</div>
        </div>
        <div class="flex-1 font-semibold">值</div>
      </div>

      <div class="w-full flex flex-col gap-2">
        <!-- 🔥 用最新输入 -->
        <div
          v-for="input in inputs"
          :key="input.name + Math.random()"
          class="w-full flex items-center text-xs gap-2"
        >
          <div class="w-[180px] flex-shrink-0 flex items-center gap-2">
            <div class="flex items-center gap-1">
              <div class="text-gray-700 line-clamp-1 break-all">{{ input.name }}</div>
              <div v-if="input.required" class="text-red-700 flex-shrink-0">*</div>
            </div>
            <div
              class="max-w-[60px] line-clamp-1 break-all text-gray-500 bg-gray-200 px-1 py-0.5 rounded flex-shrink-0"
            >
              {{ input.type }}
            </div>
          </div>
          <div class="flex-1 flex">
            <div
              v-if="input.value?.type == 'ref'"
              class="bg-white line-clamp-1 break-all text-gray-500 border px-1 py-0.5 rounded"
            >
              引用 / {{ input.value.content.ref_var_name }}
            </div>
            <div v-else class="text-gray-500 inline-block px-1 py-0.5">
              {{ input.value?.content || '-' }}
            </div>
          </div>
        </div>

        <div v-if="!inputs.length" class="text-gray-500 text-xs px-0.5">-</div>
      </div>
    </div>

    <div class="flex flex-col items-start bg-gray-100 rounded-lg p-3">
      <div class="flex items-center gap-2 mb-2 text-gray-700">
        <icon-caret-down />
        <div class="text-xs font-semibold">输出数据</div>
      </div>
      <div class="flex flex-col gap-2">
        <!-- 🔥 用最新输出 -->
        <div
          v-for="output in outputs"
          :key="output.name + Math.random()"
          class="flex items-center gap-2 text-xs"
        >
          <div class="max-w-[180px] text-gray-700 line-clamp-1 break-all">{{ output.name }}</div>
          <div class="text-gray-500 bg-gray-200 px-1 py-0.5 rounded">{{ output.type }}</div>
        </div>
      </div>
    </div>

    <Handle
      type="source"
      :position="Position.Right"
      class="!w-4 !h-4 !bg-blue-700 !text-white flex items-center justify-center"
    >
      <icon-plus :size="12" class="pointer-events-none" />
    </Handle>
  </div>
</template>

<style scoped>
.selected {
  .selected-border {
    border-color: blue !important;
  }
}
</style>
