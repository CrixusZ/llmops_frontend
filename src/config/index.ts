// api请求接口前缀
export const apiPrefix = import.meta.env.VITE_API_PREFIX

// 业务状态码
export const httpCode = {
  success: 'success',
  fail: 'fail',
  notFound: 'not_found',
  unauthorized: 'unauthorized',
  forbidden: 'forbidden',
  ValidatedError: 'validate_error',
}

// 类型字符串
export const typeMap = {
  string: '字符串',
  integer: '整型',
  float: '浮点型',
  boolean: '布尔值',
}

export type ToolFieldType = keyof typeof typeMap

// 智能体事件类型
export const QueueEvent = {
  longTermMemoryRecall: 'long_term_memory_recall',
  agentThought: 'agent_thought',
  agentMessage: 'agent_message',
  agentAction: 'agent_action',
  datasetRetrieval: 'dataset_retrieval',
  agentEnd: 'agent_ent',
  stop: 'stop',
  error: 'error',
  timeout: 'timeout',
  ping: 'ping',
}
