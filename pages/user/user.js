// pages/user/user.js
const app = getApp()

Page({
  data: {
    userInfo: null
  },

  onLoad() {
    this.loadUserInfo()
  },

  onShow() {
    this.loadUserInfo()
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = app.globalData.userInfo
    this.setData({ userInfo })
  },

  // 登录
  onLogin() {
    wx.showLoading({ title: '登录中...' })
    
    app.login().then(user => {
      wx.hideLoading()
      this.setData({ userInfo: user })
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })
    }).catch(err => {
      wx.hideLoading()
      console.error('登录失败', err)
      wx.showToast({
        title: '登录失败',
        icon: 'none'
      })
    })
  },

  // 退出登录
  onLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.logout()
          this.setData({ userInfo: null })
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
        }
      }
    })
  },

  // 我的发布
  onMyProducts() {
    wx.navigateTo({
      url: '/pages/product/mylist/mylist'
    })
  },

  // 我的购买
  onMyPurchases() {
    wx.navigateTo({
      url: '/pages/order/list/list?type=purchase'
    })
  },

  // 我的销售
  onMySales() {
    wx.navigateTo({
      url: '/pages/order/list/list?type=sale'
    })
  },

  // 编辑资料
  onEditProfile() {
    wx.navigateTo({
      url: '/pages/user/edit/edit'
    })
  },

  // 关于我们
  onAbout() {
    wx.showModal({
      title: 'PetBao',
      content: '爬宠交易担保平台 v1.0\n让爬宠交易更安全、更放心',
      showCancel: false
    })
  }
})
