// pages/order/detail/detail.js
const app = getApp()

Page({
  data: {
    orderId: null,
    order: {},
    isBuyer: false,
    isSeller: false
  },

  onLoad(options) {
    const orderId = options.id
    if (orderId) {
      this.setData({ orderId })
      this.loadOrderDetail(orderId)
    }
  },

  loadOrderDetail(orderId) {
    wx.showLoading({ title: '加载中...' })

    app.request({
      url: `/api/orders/${orderId}/`
    }).then(res => {
      const userId = app.globalData.userInfo?.id
      this.setData({
        order: res,
        isBuyer: res.buyer?.id === userId,
        isSeller: res.seller?.id === userId
      })
      wx.hideLoading()
    }).catch(err => {
      console.error('加载订单详情失败', err)
      wx.hideLoading()
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    })
  },

  onPay() {
    wx.showModal({
      title: '支付确认',
      content: `确认支付¥${this.data.order.total_amount}？`,
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '支付中...' })
          
          app.request({
            url: `/api/orders/${this.data.orderId}/pay/`,
            method: 'POST'
          }).then(res => {
            wx.hideLoading()
            wx.showToast({
              title: '支付成功',
              icon: 'success'
            })
            this.loadOrderDetail(this.data.orderId)
          }).catch(err => {
            wx.hideLoading()
            wx.showToast({
              title: '支付失败',
              icon: 'none'
            })
          })
        }
      }
    })
  },

  onShip() {
    wx.navigateTo({
      url: `/pages/order/ship/ship?id=${this.data.orderId}`
    })
  },

  onConfirmReceipt() {
    wx.showModal({
      title: '确认收货',
      content: '确认已收到商品吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' })
          
          app.request({
            url: `/api/orders/${this.data.orderId}/confirm_receipt/`,
            method: 'POST'
          }).then(res => {
            wx.hideLoading()
            wx.showToast({
              title: '确认成功',
              icon: 'success'
            })
            this.loadOrderDetail(this.data.orderId)
          }).catch(err => {
            wx.hideLoading()
            wx.showToast({
              title: '操作失败',
              icon: 'none'
            })
          })
        }
      }
    })
  },

  onCancel() {
    wx.showModal({
      title: '取消订单',
      content: '确定要取消订单吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' })
          
          app.request({
            url: `/api/orders/${this.data.orderId}/cancel/`,
            method: 'POST'
          }).then(res => {
            wx.hideLoading()
            wx.showToast({
              title: '已取消',
              icon: 'success'
            })
            this.loadOrderDetail(this.data.orderId)
          }).catch(err => {
            wx.hideLoading()
            wx.showToast({
              title: '取消失败',
              icon: 'none'
            })
          })
        }
      }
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
  },

  getStatusIcon(status) {
    const iconMap = {
      'pending_payment': '💳',
      'pending_shipment': '📦',
      'pending_receipt': '🚚',
      'completed': '✅',
      'cancelled': '❌'
    }
    return iconMap[status] || '📋'
  }
})
