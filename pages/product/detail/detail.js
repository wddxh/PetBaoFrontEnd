// pages/product/detail/detail.js
const app = getApp()

Page({
  data: {
    productId: null,
    product: {}
  },

  onLoad(options) {
    const productId = options.id
    if (productId) {
      this.setData({ productId })
      this.loadProductDetail(productId)
    }
  },

  // 加载商品详情
  loadProductDetail(productId) {
    wx.showLoading({ title: '加载中...' })
    
    app.request({
      url: `/api/products/${productId}/`,
      needAuth: false
    }).then(res => {
      this.setData({ product: res })
      wx.hideLoading()
    }).catch(err => {
      console.error('加载商品详情失败', err)
      wx.hideLoading()
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    })
  },

  // 立即购买
  onBuy() {
    // 检查是否登录
    if (!app.globalData.token) {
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

    // 跳转到订单确认页面
    wx.navigateTo({
      url: `/pages/order/create/create?productId=${this.data.productId}`
    })
  },

  // 分享
  onShareAppMessage() {
    return {
      title: this.data.product.title,
      path: `/pages/product/detail/detail?id=${this.data.productId}`,
      imageUrl: this.data.product.images && this.data.product.images.length > 0 
        ? this.data.product.images[0].image_url 
        : ''
    }
  }
})
