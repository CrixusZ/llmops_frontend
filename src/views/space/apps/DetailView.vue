<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script lang="ts" setup>
import { useRoute } from 'vue-router'
import { useGetDraftAppConfig } from '@/hooks/use-app'
import PresetPromptTextarea from './components/PresetPromptTextarea.vue'
import PreviewDebugHeader from './components/PreviewDebugHeader.vue'
import AgentAppAbility from './components/AgentAppAbility.vue'
import PreviewDebugChat from './components/PreviewDebugChat.vue'
import ModelConfig from './components/ModelConfig.vue'
import { onMounted } from 'vue'

const route = useRoute()
const props = defineProps({
  app: { type: Object, default: () => ({}), required: true },
})
const { draftAppConfigForm, loadDraftAppConfig } = useGetDraftAppConfig()

// 2.页面DOM加载完毕时执行函数
onMounted(async () => {
  await loadDraftAppConfig(String(route.params?.app_id))
})
</script>

<template>
  <div class="flex-1 w-full min-h-0 bg-white">
    <div class="flex-1 grid grid-cols-[26fr_14fr] h-full w-full">
      <div class="bg-gray-50 flex flex-col h-full">
        <div class="flex items-center h-16 border-b !border-gray-300 p-4">
          <div class="text-lg text-gray-700">应用编排</div>
          <model-config
            :dialog_round="draftAppConfigForm.dialog_round"
            v-model:model_config="draftAppConfigForm.model_config"
            :app_id="String(route.params?.app_id)"
          />
        </div>
        <div class="grid grid-cols-[13fr_13fr] overflow-hidden h-[calc(100vh-141px)]">
          <div class="border-r !border-gray-300 py-4">
            <preset-prompt-textarea
              v-model:preset_prompt="draftAppConfigForm.preset_prompt"
              :app_id="String(route.params?.app_id)"
            />
          </div>
          <agent-app-ability
            :draft_app_config="draftAppConfigForm"
            :app_id="String(route.params?.app_id)"
          />
        </div>
      </div>
      <div class="min-w-[404px]">
        <preview-debug-header
          :app_id="String(route.params?.app_id)"
          :long_term_memory="draftAppConfigForm.long_term_memory"
        />
        <preview-debug-chat
          :suggested_after_answer="draftAppConfigForm.suggested_after_answer"
          :opening_questions="draftAppConfigForm.opening_questions"
          :opening_statement="draftAppConfigForm.opening_statement"
          :app="props.app"
          :app_id="props.app?.id"
        />
      </div>
    </div>
  </div>
</template>

<style scoped></style>
