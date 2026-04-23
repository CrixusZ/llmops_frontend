<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { type PropType } from 'vue'
import { QueueEvent } from '@/config'

// 1.定义自定义组件所需数据
const props = defineProps({
  loading: { type: Boolean, default: false, required: true },
  agent_thoughts: {
    type: Array as PropType<Record<string, any>[]>,
    default: () => [],
    required: true,
  },
  visible: { type: Boolean, default: false, required: true },
})

const emit = defineEmits(['update:visible'])
</script>

<template>
  <!-- 智能体推理步骤 -->
  <div
    :class="`flex flex-col !rounded-2xl !border ${props.visible ? 'w-[320px]' : 'w-[180px]'}`"
    style="overflow: hidden"
  >
    <div
      :class="`flex items-center justify-between h-10 rounded-2xl bg-gray-100 px-4 text-gray-700 cursor-pointer w-auto ${props.visible ? 'rounded-bl-none rounded-br-none' : ''}`"
      @click="emit('update:visible', !props.visible)"
    >
      <!-- 左侧图标与标题 -->
      <div class="flex items-center gap-2">
        <icon-list />
        {{ props.visible ? '隐藏' : '显示' }}运行流程
      </div>
      <!-- 右侧图标 -->
      <div class="">
        <template v-if="props.loading">
          <icon-loading />
        </template>
        <template v-else>
          <icon-up v-if="props.visible" />
          <icon-down v-else />
        </template>
      </div>
    </div>
    <!-- 底部内容 -->
    <a-collapse class="agent-thought" v-if="props.visible" destroy-on-hide :bordered="false">
      <a-collapse-item
        v-for="agent_thought in props.agent_thoughts.filter((item: any) =>
          [
            QueueEvent.longTermMemoryRecall,
            QueueEvent.agentThought,
            QueueEvent.datasetRetrieval,
            QueueEvent.agentAction,
            QueueEvent.agentMessage,
          ].includes(item.event),
        )"
        :key="agent_thought.id"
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
          <div class="text-gray-500">{{ agent_thought.latency.toFixed(2) }}s</div>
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
  .arco-collapse-item-content {
    padding: 0 16px;
  }
}
.agent-thought {
  background: transparent !important;
  border-radius: 0 0 16px 16px !important;
}
.agent-thought :deep(.ant-collapse-item) {
  border-radius: 0 !important;
  border-bottom: none !important;
}
.agent-thought :deep(.ant-collapse-header) {
  background: transparent !important;
  padding: 8px 16px !important;
}
.agent-thought :deep(.ant-collapse-content) {
  background: transparent !important;
}
</style>
