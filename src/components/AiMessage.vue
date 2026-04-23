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

  // 👇 新增接收父组件传进来的展开状态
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

    <div class="flex flex-col items-start gap-2 w-full">
      <div class="text-gray-700 font-bold">{{ props.app?.name }}</div>

      <!-- 👇 透传给 AgentThought -->
      <agent-thought
        :agent_thoughts="props.agent_thoughts"
        :loading="props.loading"
        :visible="props.thoughtVisible"
        @update:visible="(v) => emit('update:thoughtVisible', v)"
      />

      <div
        v-if="props.loading && props.answer.trim() === ''"
        :class="`${props.message_class} border border-gray-200 text-gray-700 px-4 py-3 rounded-2xl break-all`"
      >
        <dot-flashing />
      </div>
      <div
        v-else
        :class="`${props.message_class} markdown-body border border-gray-200 text-gray-700 px-4 py-3 rounded-2xl break-all`"
        v-html="compiledMarkdown"
      ></div>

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

      <div v-if="props.suggested_questions.length > 0" class="flex flex-col gap-2">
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

<style scoped></style>
