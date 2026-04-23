/* eslint-disable @typescript-eslint/no-explicit-any */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import storage from '@/utils/storage'

const initAccount = {
  id: '',
  name: '',
  email: '',
  avatar: '',
  last_login_ip: '',
  last_login_at: '',
  created_at: '',
}

export const useAccountStore = defineStore('account', () => {
  // 定义数据
  const account = ref(storage.get('account', initAccount))

  const update = (params: any) => {
    account.value = { ...account.value, ...params }
    storage.set('account', account.value)
  }

  const clear = () => {
    account.value = initAccount
    storage.remove('account')
  }

  return { account, update, clear }
})
