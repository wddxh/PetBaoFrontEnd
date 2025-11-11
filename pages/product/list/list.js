// pages/product/list/list.js
const app = getApp()

Page({
  data: {
    products: [],
    loading: false,
    searchKey: '',
    categoryId: null,
    page: 1,
    hasMore: true
  },

  onLoad(options) {
    const categoryId = options.category
    if (categoryId) {
      this.setData({ categoryId })
    }
    this.loadProducts()
  },

  loadProducts(refresh = false) {
    if (this.data.loading || (!refresh && !this.data.hasMore)) return

    this.setData({ loading: true })

    const params = {
      page: refresh ? 1 : this.data.page,
      status: 'available'
    }

    if (this.data.categoryId) {
      params.category = this.data.categoryId
    }

    if (this.data.searchKey) {
      params.search = this.data.searchKey
    }

    const queryString = Object.keys(params).map(key => `${key}=${params[key]}`).join('&')

    app.request({
      url: `/api/products/?${queryString}`,
      needAuth: false
    }).then(res => {
      const products = res.results || res
      this.setData({
        products: refresh ? products : [...this.data.products, ...products],
        loading: false,
        page: refresh ? 2 : this.data.page + 1,
        hasMore: res.next ? true : false
      })
    }).catch(err => {
      console.error('加载商品失败', err)
      this.setData({ loading: false })
    })
  },

  onSearchInput(e) {
    this.setData({ searchKey: e.detail.value })
  },

  onSearch() {
    this.setData({ products: [], page: 1, hasMore: true })
    this.loadProducts(true)
  },

  onProductTap(e) {
    const productId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/detail/detail?id=${productId}`
    })
  },

  onReachBottom() {
    this.loadProducts()
  },

  onPullDownRefresh() {
    this.loadProducts(true)
    wx.stopPullDownRefresh()
  }
})
