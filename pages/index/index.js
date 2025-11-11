// pages/index/index.js
const app = getApp()

Page({
  data: {
    categories: [],
    products: [],
    loading: false
  },

  onLoad() {
    this.loadCategories()
    this.loadProducts()
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadProducts()
  },

  // 加载分类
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

  // 加载商品列表
  loadProducts() {
    this.setData({ loading: true })
    
    app.request({
      url: '/api/products/?status=available&page_size=10',
      needAuth: false
    }).then(res => {
      this.setData({
        products: res.results || res,
        loading: false
      })
    }).catch(err => {
      console.error('加载商品失败', err)
      this.setData({ loading: false })
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    })
  },

  // 点击分类
  onCategoryTap(e) {
    const categoryId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/list/list?category=${categoryId}`
    })
  },

  // 点击商品
  onProductTap(e) {
    const productId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/detail/detail?id=${productId}`
    })
  },

  // 查看更多
  onViewMore() {
    wx.switchTab({
      url: '/pages/category/category'
    })
  }
})
