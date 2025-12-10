import CryptoJS from 'crypto-js'
import { error as logError, warn as logWarn, info as logInfo } from './logger'

export default class SparkApi {
  constructor(appid, apiKey, apiSecret) {
    this.appid = appid
    this.apiKey = apiKey
    this.apiSecret = apiSecret
    this.url = 'wss://spark-api.xf-yun.com/v1.1/chat'
    this.ws = null
    this.reconnectTimer = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5 // 最大重连次数
    this.reconnectDelay = 1000 // 初始重连延迟（毫秒）
    this.maxReconnectDelay = 30000 // 最大重连延迟（毫秒）
    this.isManualClose = false // 是否为手动关闭
    this.onMessageCallback = null
    this.onErrorCallback = null
    this.onCloseCallback = null
    this.onReconnectCallback = null
  }

  // 生成鉴权url
  getAuthUrl() {
    const host = 'spark-api.xf-yun.com/v1.1/chat'
    const date = new Date().toUTCString()
    const signatureOrigin = `host: ${host}\ndate: ${date}\nGET /v1.1/chat HTTP/1.1`
    const signatureSha = CryptoJS.HmacSHA256(signatureOrigin, this.apiSecret)
    const signature = CryptoJS.enc.Base64.stringify(signatureSha)
    const authorizationOrigin = `api_key="${this.apiKey}", algorithm="hmac-sha256", headers="host date request-line", signature="${signature}"`
    const authorization = btoa(authorizationOrigin)
    return `${this.url}?authorization=${authorization}&date=${date}&host=${host}`
  }

  // 创建WebSocket连接
  createConnection(onMessage, onError, onClose, onReconnect) {
    this.onMessageCallback = onMessage
    this.onErrorCallback = onError
    this.onCloseCallback = onClose
    this.onReconnectCallback = onReconnect
    this.isManualClose = false
    this.reconnectAttempts = 0

    return this.connect()
  }

  // 建立WebSocket连接
  connect() {
    try {
      const url = this.getAuthUrl()
      this.ws = new WebSocket(url)

      this.ws.onopen = () => {
        logInfo('WebSocket连接已建立')
        this.reconnectAttempts = 0 // 重置重连次数
        if (this.onReconnectCallback && this.reconnectAttempts > 0) {
          this.onReconnectCallback()
        }
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.onMessageCallback && this.onMessageCallback(data)
        } catch (error) {
          logError('解析WebSocket消息失败', error)
          this.onErrorCallback && this.onErrorCallback(error)
        }
      }

      this.ws.onerror = (error) => {
        logError('WebSocket错误', error)
        this.onErrorCallback && this.onErrorCallback(error)
        // 不在这里重连，因为会触发onclose
      }

      this.ws.onclose = (event) => {
        logWarn(`WebSocket连接已关闭 (code: ${event.code}, reason: ${event.reason})`)
        this.onCloseCallback && this.onCloseCallback(event)

        // 如果不是手动关闭且未达到最大重连次数，则尝试重连
        if (!this.isManualClose && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnect()
        } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          logError(`WebSocket重连失败，已达到最大重连次数 (${this.maxReconnectAttempts})`)
        }
      }

      return this.ws
    } catch (error) {
      logError('创建WebSocket连接失败', error)
      this.onErrorCallback && this.onErrorCallback(error)
      // 如果连接失败，也尝试重连
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnect()
      }
      return null
    }
  }

  // 重连WebSocket（使用指数退避算法）
  reconnect() {
    // 清除之前的重连定时器
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
    }

    // 计算延迟时间（指数退避）
    const delay = Math.min(
      this.reconnectDelay * Math.pow(2, this.reconnectAttempts),
      this.maxReconnectDelay
    )

    this.reconnectAttempts++
    logWarn(`将在 ${delay}ms 后尝试第 ${this.reconnectAttempts} 次重连...`)

    this.reconnectTimer = setTimeout(() => {
      logInfo(`尝试重连WebSocket (第 ${this.reconnectAttempts} 次)`)
      this.connect()
    }, delay)
  }

  // 手动关闭连接
  close() {
    this.isManualClose = true
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }

  // 获取连接状态
  getReadyState() {
    return this.ws ? this.ws.readyState : WebSocket.CLOSED
  }

  // 判断是否已连接
  isConnected() {
    return this.ws && this.ws.readyState === WebSocket.OPEN
  }

  // 发送消息
  sendMessage(messages) {
    // 如果没有传入ws参数，使用当前实例的ws
    if (!this.ws) {
      logWarn('WebSocket未连接，尝试创建新连接')
      this.connect()
      return false
    }

    if (this.ws.readyState !== WebSocket.OPEN) {
      logWarn(`WebSocket未就绪，当前状态: ${this.ws.readyState}`)
      // 如果正在连接中，等待一下
      if (this.ws.readyState === WebSocket.CONNECTING) {
        setTimeout(() => {
          this.sendMessage(messages)
        }, 1000)
      } else {
        // 否则尝试重连
        this.reconnect()
      }
      return false
    }

    try {
      const params = {
        header: {
          app_id: this.appid,
          uid: '12345'
        },
        parameter: {
          chat: {
            domain: 'general',
            temperature: 0.5,
            max_tokens: 2048
          }
        },
        payload: {
          message: {
            text: [{
              role: 'user',
              content: messages
            }]
          }
        }
      }

      this.ws.send(JSON.stringify(params))
      return true
    } catch (error) {
      logError('发送WebSocket消息失败', error)
      this.onErrorCallback && this.onErrorCallback(error)
      return false
    }
  }
}
