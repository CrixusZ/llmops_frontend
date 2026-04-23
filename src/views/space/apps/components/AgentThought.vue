<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { computed, ref, type PropType } from 'vue'
import { QueueEvent } from '@/config'

const props = defineProps({
  loading: { type: Boolean, default: false, required: true },
  agent_thoughts: {
    type: Array as PropType<Record<string, any>[]>,
    default: () => [],
    required: true,
  },
  visible: { type: Boolean, default: false },
})

const emit = defineEmits(['update:visible'])
const localVisible = computed({
  get: () => props.visible,
  set: (v) => emit('update:visible', v),
})

const activeKeys = ref<string[]>([])

const filteredThoughts = computed(() =>
  props.agent_thoughts.filter((item: any) =>
    [
      QueueEvent.longTermMemoryRecall,
      QueueEvent.agentThought,
      QueueEvent.datasetRetrieval,
      QueueEvent.agentAction,
      QueueEvent.agentMessage,
    ].includes(item.event),
  ),
)

// ✅ 修复：手动控制展开收起
const toggleItem = (id: string) => {
  const index = activeKeys.value.findIndex((i) => i === id)
  if (index > -1) {
    activeKeys.value = activeKeys.value.filter((i) => i !== id)
  } else {
    activeKeys.value.push(id)
  }
}
</script>

<template>
  <div
    class="flex flex-col rounded-2xl border transition-all duration-300"
    :class="localVisible ? 'w-[320px]' : 'w-[180px]'"
  >
    <div
      class="flex items-center justify-between h-10 rounded-2xl bg-gray-100 px-4 text-gray-700 cursor-pointer"
      :class="localVisible ? 'rounded-bl-none rounded-br-none' : ''"
      @click="localVisible = !localVisible"
    >
      <div class="flex items-center gap-2">
        <icon-list />
        {{ localVisible ? '隐藏' : '显示' }}运行流程
      </div>
      <div>
        <template v-if="props.loading">
          <icon-loading />
        </template>
        <template v-else>
          <icon-up v-if="localVisible" />
          <icon-down v-else />
        </template>
      </div>
    </div>

    <!-- 去掉所有花里胡哨，只保留核心 -->
    <a-collapse
      v-if="localVisible && filteredThoughts.length > 0"
      class="agent-thought"
      :bordered="false"
      v-model:activeKey="activeKeys"
    >
      <a-collapse-item
        v-for="agent_thought in filteredThoughts"
        :key="agent_thought.id"
        :name="String(agent_thought.id)"
        @click="toggleItem(String(agent_thought.id))"
      >
        <template #expand-icon>
          <icon-file v-if="agent_thought.event === QueueEvent.longTermMemoryRecall" />
          <icon-language v-else-if="agent_thought.event === QueueEvent.agentThought" />
          <icon-storage v-else-if="agent_thought.event === QueueEvent.datasetRetrieval" />
          <icon-tool v-else-if="agent_thought.event === QueueEvent.agentAction" />
          <icon-message v-else-if="agent_thought.event === QueueEvent.agentMessage" />
        </template>

        <template #header>
          <div class="text-gray-700" v-if="agent_thought.event === QueueEvent.longTermMemoryRecall">
            长期记忆召回
          </div>
          <div class="text-gray-700" v-else-if="agent_thought.event === QueueEvent.agentThought">
            智能体推理
          </div>
          <div
            class="text-gray-700"
            v-else-if="agent_thought.event === QueueEvent.datasetRetrieval"
          >
            搜索知识库
          </div>
          <div class="text-gray-700" v-else-if="agent_thought.event === QueueEvent.agentAction">
            调用工具
          </div>
          <div class="text-gray-700" v-else-if="agent_thought.event === QueueEvent.agentMessage">
            智能体消息
          </div>
        </template>

        <template #extra>
          <div class="text-gray-500">{{ agent_thought.latency?.toFixed(2) || '0.00' }}s</div>
        </template>

        <div
          v-if="['agent_thought', 'agent_message'].includes(agent_thought.event)"
          class="text-xs text-gray-500 line-clamp-4 break-all"
        >
          {{ agent_thought.thought || '-' }}
        </div>
        <div v-else class="text-xs text-gray-500 line-clamp-4 break-all">
          {{ agent_thought.observation || '-' }}
        </div>
      </a-collapse-item>
    </a-collapse>
  </div>
</template>

<style scoped>
.agent-thought {
  background: transparent !important;
  border-radius: 0 0 16px 16px !important;
}
.agent-thought :deep(.arco-collapse-item) {
  border-radius: 0 !important;
  border-bottom: none !important;
}
.agent-thought :deep(.arco-collapse-header) {
  background: transparent !important;
  padding: 8px 16px !important;
}
.agent-thought :deep(.arco-collapse-content) {
  background: transparent !important;
}
.agent-thought :deep(.arco-collapse-item-content) {
  padding: 0 16px !important;
}
</style>
