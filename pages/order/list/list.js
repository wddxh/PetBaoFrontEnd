// pages/order/list/list.js
const app = getApp()

Page({
  data: {
    orders: [],
    loading: false,
    activeTab: 'all',
    orderType: 'purchase' // purchase or sale
  },

  onLoad(options) {
    // 检查登录状态 - 云托管模式不需要token，检查userInfo
    if (!app.checkLogin()) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        success: (res) => {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/user/user'
            })
          }
        }
      })
      return
    }

    const type = options.type || 'purchase'
    this.setData({ orderType: type })
    this.loadOrders()
  },

  loadOrders() {
    this.setData({ loading: true })

    const endpoint = this.data.orderType === 'purchase' 
      ? '/api/orders/my_purchases/'
      : '/api/orders/my_sales/'

    const params = this.data.activeTab !== 'all' 
      ? `?status=${this.data.activeTab}`
      : ''

    app.request({
      url: `${endpoint}${params}`
    }).then(res => {
      this.setData({
        orders: res.results || res,
        loading: false
      })
    }).catch(err => {
      console.error('加载订单失败', err)
      this.setData({ loading: false })
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    })
  },

  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ activeTab: tab })
    this.loadOrders()
  },

  onOrderTap(e) {
    const orderId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/order/detail/detail?id=${orderId}`
    })
  },

  getStatusText(status) {
    const statusMap = {
      'pending_payment': '待支付',
      'pending_shipment': '待发货',
      'pending_receipt': '待收货',
      'completed': '已完成',
      'cancelled': '已取消'
    }
    return statusMap[status] || status
  }
})
