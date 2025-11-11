// pages/chat/chat.js
const app = getApp()

Page({
  data: {
    orderId: null,
    messages: [],
    inputText: '',
    scrollToView: '',
    currentUserId: null
  },

  onLoad(options) {
    const orderId = options.orderId
    if (orderId) {
      this.setData({ 
        orderId,
        currentUserId: app.globalData.userInfo?.id
      })
      this.loadMessages()
    }
  },

  loadMessages() {
    app.request({
      url: `/api/messages/?order=${this.data.orderId}`
    }).then(res => {
      const messages = res.results || res
      this.setData({ 
        messages,
        scrollToView: `msg-${messages.length - 1}`
      })
    }).catch(err => {
      console.error('加载消息失败', err)
    })
  },

  onInput(e) {
    this.setData({ inputText: e.detail.value })
  },

  onSend() {
    const content = this.data.inputText.trim()
    if (!content) return

    app.request({
      url: '/api/messages/',
      method: 'POST',
      data: {
        order: this.data.orderId,
        receiver: 0, // TODO: Get receiver from order
        message_type: 'text',
        content: content
      }
    }).then(res => {
      this.setData({ inputText: '' })
      this.loadMessages()
    }).catch(err => {
      wx.showToast({
        title: '发送失败',
        icon: 'none'
      })
    })
  }
})
