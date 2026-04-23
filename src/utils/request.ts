/* eslint-disable @typescript-eslint/no-explicit-any */
import { apiPrefix, httpCode } from '@/config'
import { Message } from '@arco-design/web-vue'
import { useCredentialStore } from '@/stores/credential'
import router from '@/router'

// 1. 接口超时 100s
// 2. 不需要写api前缀
// 3.对get和post 进行封装
// 4. 每次获取数据都要使用response.json()需要封装

// 1.接口超时 100s
const TIME_OUT = 100 * 1000
// 2 基础配置
const baseConfig: any = {
  method: 'GET',
  mode: 'cors',
  credentials: 'include',
  headers: new Headers({
    'Content-Type': 'application/json',
  }),
  redirect: 'follow',
}

// 3 fetch参数提示, Omit把RequestInit中的body属性去掉
type FetchOptions = Omit<RequestInit, 'body'> & {
  params?: Record<string, any>
  body?: BodyInit | Record<string, any> | null
}

// 4. 封装基础的fetch请求
export const baseFetch = <T>(url: string, fetchOptions: FetchOptions): Promise<T> => {
  // 5 将所有的配置信息合并起来
  const options: typeof baseConfig & FetchOptions = Object.assign({}, baseConfig, fetchOptions)

  const { credential, clear: clearCredential } = useCredentialStore()
  const access_token = credential?.access_token
  if (access_token && options.headers) {
    options.headers.set('Authorization', `Bearer ${access_token}`)
  }

  // if (access_token) options.headers.set('Authorization', '')

  // 6 组装url
  let urlWithPrefix = `${apiPrefix}${url.startsWith('/') ? url : `/${url}`}`
  // 7 解构出对应的请求方法，params，body参数
  const { method, params, body } = options

  // 8 如果请求是GET，就把params拼接到url上
  if (method === 'GET' && params) {
    const paramsArray: string[] = []
    Object.keys(params).forEach((key) => {
      //key=value&key2=value2
      paramsArray.push(`${key}=${encodeURIComponent(params[key])}`)
    })
    // 判断urlWithPRefix是否包含?，如果包含?，就在后面拼接&，否则拼接?
    if (urlWithPrefix.search(/\?/) === -1) {
      urlWithPrefix += `?${paramsArray.join('&')}`
    } else {
      urlWithPrefix += `&${paramsArray.join('&')}`
    }

    delete options.params
  }
  // 9.处理post传递的数据
  if (body && !(body instanceof FormData)) {
    options.body = JSON.stringify(body)
  }
  // 10
  return Promise.race([
    // 11 使用定时器来检测是否超时
    new Promise((resolve, reject) => {
      setTimeout(() => {
        reject(new Error('请求超时'))
      }, TIME_OUT)
    }),
    // 12 发起一个正常请求
    new Promise((resolve, reject) => {
      globalThis
        .fetch(urlWithPrefix, options as RequestInit)
        .then(async (res) => {
          // resolve(res.json())

          const json = await res.json()
          if (json.code === httpCode.success) {
            resolve(json)
          } else if (json.code === httpCode.unauthorized) {
            clearCredential()
            router.replace({ path: '/auth/login' })
          } else if (json.code === httpCode.notFound) {
            await router.push({ name: 'errors-not-found' })
          } else if (json.code === httpCode.forbidden) {
            await router.push({ name: 'errors-forbidden' })
          } else {
            Message.error(json.message)
            reject(new Error(json.message))
          }
        })
        .catch((err) => {
          Message.error(err.message)
          reject(err)
        })
    }),
  ]) as Promise<T>
}

/**
 * 处理 SSE POST 流式请求
 * @param url 接口路径
 * @param fetchOptions fetch配置（包含body、headers等）
 * @param onData 流式数据回调函数
 * @returns Promise<void> 流式结束/出错的Promise
 */
export const ssePost = async (
  url: string,
  fetchOptions: FetchOptions,
  onData: (data: { [key: string]: any }) => void,
): Promise<void> => {
  // 5.1 组装基础的fetch请求配置
  const options = Object.assign({}, baseConfig, { method: 'POST' }, fetchOptions)
  const { credential } = useCredentialStore()
  const access_token = credential.access_token
  if (access_token) options.headers.set('Authorization', `Bearer ${access_token}`)
  // 5.2 组装请求url
  const urlWithPrefix = `${apiPrefix}${url.startsWith('/') ? url : `/${url}`}`

  // 5.3 解构body参数，并处理body对应的数据
  const { body } = fetchOptions
  if (body) {
    options.body = JSON.stringify(body)
  }

  // 5.4 发起请求并处理流式事件响应
  const response = await globalThis.fetch(urlWithPrefix, options as RequestInit)
  // 5. 处理流式响应（返回Promise，便于外部捕获错误/监听结束）

  const contentType = response.headers.get('Content-Type')
  if (contentType?.includes('application/json')) {
    return await response.json()
  }

  return handleStream(response, onData)
}

export const upload = <T>(url: string, options: { [key: string]: any } = {}): Promise<T> => {
  // 1 组装请求url
  const urlWithPrefix = `${apiPrefix}${url.startsWith('/') ? url : `/${url}`}`

  // 2.组装XHR请求配置信息
  const defaultOptions = {
    method: 'POST',
    url: urlWithPrefix,
    headers: {},
    data: {},
  }

  options = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  }

  const { credential, clear: clearCredential } = useCredentialStore()
  const access_token = credential.access_token
  if (access_token) options.headers['Authorization'] = `Bearer ${access_token}`
  // 3.构建promise使用xhr完成文件上传
  return new Promise((resolve, reject) => {
    // 4.创建xhr服务
    const xhr = new XMLHttpRequest()

    // 5.初始化xhr请求并配置headers
    xhr.open(options.method, options.url, true)
    for (const key in options.headers) {
      xhr.setRequestHeader(key, options.headers[key])
    }

    // 6.设置xhr响应格式并携带授权凭证(例如cookie)
    xhr.responseType = 'json'
    xhr.withCredentials = true

    // 7.监听xhr请求状态并到处数据
    xhr.onreadystatechange = async () => {
      // 8 判断xhr的状态是不是4，如果为4则代表传输完成(涵盖成功与失败)
      if (xhr.readyState === 4) {
        // 9 判断xhr的状态码是否为200，如果为200则代表请求成功
        if (xhr.status === 200) {
          // 10.判断业务状态码是否正常
          const response = xhr.response
          if (response.code === httpCode.success) {
            resolve(response)
          } else if (response.code === httpCode.unauthorized) {
            clearCredential()
            await router.replace({ path: '/auth/login' })
          } else {
            reject(xhr.response)
          }
        } else {
          reject(xhr)
        }
      }
    }

    // 10.xhr进度监听
    xhr.upload.onprogress = options.onprogress

    // 11.发送请求
    xhr.send(options.data)
  })
}

// const handleStream = (res: Response, onData: (data: { [key: string]: any }) => void) => {
//   // 1.检测网络请求是否正常
//   if (!res.ok) throw new Error(`网络请求异常: ${res.status} ${res.statusText}`)

//   // 2.构建reader以及decoder
//   const reader = res.body?.getReader()
//   if (!reader) throw new Error('无法获取响应流读取器')

//   const decoder = new TextDecoder('utf-8')
//   let buffer = ''

//   // 3.封装read函数用于去读取数据
//   const read = () => {
//     let hasError = false
//     reader?.read().then((result: any) => {
//       // 流式读取完成，resolve结束Promise
//       if (result.done) return

//       buffer += decoder.decode(result.value, { stream: true })

//       const lines = buffer.split('\n')
//       // console.log('lines', lines)

//       let event = ''
//       let data = ''

//       try {
//         lines.forEach((line) => {
//           line = line.trim()
//           if (line.startsWith('event:')) {
//             event = line.slice(6).trim()
//           } else if (line.startsWith('data:')) {
//             data = line.slice(5).trim()
//           }

//           // 每个事件一空行结束，只有event和data同时存在，才表示一次流式时间数据完整获取到
//           if (line === '') {
//             if (event !== '' && data !== '') {
//               // console.log('data1111111111', data)
//               onData({ event, data: JSON.parse(data) })
//             }
//             event = ''
//             data = ''
//           }
//         })
//         buffer = lines.pop() || ''
//       } catch (e: any) {
//         console.log('ssssssss', e)
//         hasError = true
//       }

//       if (!hasError) read()
//     })
//   }

//   // 4.开始读取数据
//   read()
// }

// 辅助函数：处理最后残留消息
function parseSSELine(buffer: string): { event: string; data: any } | null {
  try {
    const lines = buffer.split('\n')
    let event = ''
    let data = ''
    for (const line of lines) {
      const trim = line.trim()
      if (trim.startsWith('event:')) event = trim.slice(6).trim()
      if (trim.startsWith('data:')) data = trim.slice(5).trim()
    }
    if (event && data) return { event, data: JSON.parse(data) }
  } catch (e: any) {
    console.warn(e)
  }
  return null
}

const handleStream = (
  res: Response,
  onData: (data: Record<string, any>) => void,
): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!res.ok) {
      reject(new Error(`网络请求异常: ${res.status} ${res.statusText}`))
      return
    }

    const reader = res.body?.getReader()
    if (!reader) {
      reject(new Error('无法获取响应流读取器'))
      return
    }

    const decoder = new TextDecoder('utf-8')
    let buffer = ''
    // 逐行解析 后面修改放到外面防止read函数递归执行导致event和data被重置了
    let event = ''
    let data = ''

    const read = () => {
      reader
        .read()
        .then((result) => {
          if (result.done) {
            // 处理剩余数据
            if (buffer.trim() !== '') {
              try {
                const eventObj = parseSSELine(buffer.trim())
                if (eventObj) onData(eventObj)
              } catch (e: any) {
                console.warn('SSE 解析失败', e)
              }
            }
            resolve()
            return
          }

          // 解码数据流
          buffer += decoder.decode(result.value, { stream: true })

          // 按行分割 SSE 消息
          const lines = buffer.split('\n')
          buffer = lines.pop() || '' // 剩余不完整行放回 buffer

          for (const line of lines) {
            const trimmed = line.trim()
            if (trimmed === '') {
              // 空行 = 一条消息结束
              if (event && data) {
                try {
                  onData({ event, data: JSON.parse(data) })
                } catch (e) {
                  console.warn('SSE 解析失败', e)
                }
                event = ''
                data = ''
              }
              continue
            }

            if (trimmed.startsWith('event:')) {
              event = trimmed.slice(6).trim()
            } else if (trimmed.startsWith('data:')) {
              data = trimmed.slice(5).trim()
            }
          }

          read()
        })
        .catch(reject)
    }

    read()
  })
}

export const request = <T>(url: string, options: FetchOptions) => {
  return baseFetch<T>(url, options)
}

export const get = <T>(url: string, options = {}) => {
  return request<T>(url, Object.assign({}, options, { method: 'GET' }))
}

export const post = <T>(url: string, options = {}) => {
  return request<T>(url, Object.assign({}, options, { method: 'POST' }))
}
