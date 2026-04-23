<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { computed, type PropType } from 'vue'
import MarkdownIt from 'markdown-it'

import DotFlashing from '@/components/DotFlashing.vue'
import AgentThought from './AgentThought.vue'
import 'github-markdown-css/github-markdown.css'

const props = defineProps({
  app: { type: Object, default: () => ({}), required: true },
  answer: { type: String, default: '', required: true },
  loading: { type: Boolean, default: false, required: false },
  latency: { type: Number, default: 0, required: false },
  total_token_count: { type: Number, default: 0, required: false },
  agent_thoughts: {
    type: Array as PropType<Record<string, any>[]>,
    default: () => [],
    required: true,
  },
  message_class: { type: String, default: '!bg-gray-100', required: false },
  suggested_questions: { type: Array as PropType<string[]>, default: () => [], required: false },
  thoughtVisible: { type: Boolean, default: false },
})

const emit = defineEmits(['selectSuggestedQuestion', 'update:thoughtVisible'])
const md = MarkdownIt()
const compiledMarkdown = computed(() => {
  return md.render(props.answer)
})
</script>

<template>
  <div class="flex gap-2">
    <a-avatar
      v-if="props.app?.icon"
      :size="30"
      shape="circle"
      class="flex-shrink-0"
      :image-url="props.app?.icon"
    />
    <a-avatar v-else :size="30" shape="circle" class="flex-shrink-0 !bg-blue-700">
      <icon-apps />
    </a-avatar>

    <div class="flex flex-col items-start gap-2" style="width: 100%; max-width: calc(100% - 40px)">
      <div class="text-gray-700 font-bold">{{ props.app?.name }}</div>

      <agent-thought
        :agent_thoughts="props.agent_thoughts"
        :loading="props.loading"
        :visible="props.thoughtVisible"
        @update:visible="(v) => emit('update:thoughtVisible', v)"
      />

      <div
        v-if="props.loading && props.answer.trim() === ''"
        :class="`${props.message_class} border border-gray-200 text-gray-700 px-4 py-3 rounded-2xl`"
      >
        <dot-flashing />
      </div>

      <!-- 核心：三层嵌套锁死宽度 -->
      <div v-else style="width: 100%; max-width: 100%; overflow: hidden">
        <div style="width: 100%; max-width: 100%; overflow-x: auto">
          <div
            :class="[props.message_class, 'markdown-body']"
            class="border border-gray-200 text-gray-700 px-4 py-3 rounded-2xl"
            style="width: 100%; max-width: 100%; box-sizing: border-box"
            v-html="compiledMarkdown"
          ></div>
        </div>
      </div>

      <div class="flex items-center justify-between">
        <a-space class="text-xs">
          <template #split>
            <a-divider direction="vertical" class="m-0" />
          </template>
          <div class="flex items-center gap-1 text-gray-500">
            <icon-check />
            {{ props.latency.toFixed(2) }}s
          </div>
          <div class="text-gray-500">{{ props.total_token_count }} Tokens</div>
        </a-space>
      </div>

      <div v-if="props.suggested_questions.length > 0" class="flex flex-col gap-2 w-full">
        <div
          v-for="(suggested_question, idx) in props.suggested_questions"
          :key="idx"
          class="px-4 py-1.5 border rounded-lg text-gray-700 cursor-pointer hover:bg-gray-50"
          @click="() => emit('selectSuggestedQuestion', suggested_question)"
        >
          {{ suggested_question }}
        </div>
      </div>
    </div>
  </div>
</template>

<style>
/* 强制覆盖 github-markdown 的全局样式 */
.markdown-body {
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  overflow: hidden !important;
}

.markdown-body pre {
  background-color: #374151 !important;
  color: #ffffff !important;
  margin: 12px 0 !important;
  padding: 16px !important;
  border-radius: 8px !important;
  width: 100% !important;
  max-width: 100% !important;
  overflow-x: auto !important;
  white-space: pre !important;
}

.markdown-body pre code {
  white-space: pre !important;
}

.markdown-body table {
  display: block !important;
  width: auto !important;
  max-width: 100% !important;
  overflow-x: auto !important;
  border-collapse: collapse;
}
</style>
