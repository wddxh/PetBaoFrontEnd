// pages/category/category.js
const app = getApp()

Page({
  data: {
    categories: []
  },

  onLoad() {
    this.loadCategories()
  },

  loadCategories() {
    app.request({
      url: '/api/categories/',
      needAuth: false
    }).then(res => {
      this.setData({
        categories: res.results || res
      })
    }).catch(err => {
      console.error('加载分类失败', err)
    })
  },

  onCategoryTap(e) {
    const categoryId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/list/list?category=${categoryId}`
    })
  }
})
