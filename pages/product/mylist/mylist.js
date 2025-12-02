// pages/product/mylist/mylist.js
const app = getApp()

Page({
  data: {
    products: [],
    loading: false,
    hasMore: true,
    page: 1
  },

  onLoad() {
    // 检查登录状态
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

    this.loadMyProducts()
  },

  onShow() {
    // 从编辑页面返回时刷新列表
    if (this.data.products.length > 0) {
      this.refreshList()
    }
  },

  // 加载我的商品
  loadMyProducts() {
    if (this.data.loading || !this.data.hasMore) return

    this.setData({ loading: true })

    app.request({
      url: '/api/products/my_products/',
      method: 'GET',
      data: {
        page: this.data.page
      }
    }).then(res => {
      const products = res.results || res
      this.setData({
        products: this.data.page === 1 ? products : [...this.data.products, ...products],
        loading: false,
        hasMore: res.next ? true : false,
        page: this.data.page + 1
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

  // 刷新列表
  refreshList() {
    this.setData({
      products: [],
      page: 1,
      hasMore: true
    })
    this.loadMyProducts()
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.refreshList()
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadMyProducts()
  },

  // 查看商品详情
  onViewDetail(e) {
    const productId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/detail/detail?id=${productId}`
    })
  },

  // 编辑商品
  onEdit(e) {
    const productId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/edit/edit?id=${productId}`
    })
  },

  // 删除商品
  onDelete(e) {
    const productId = e.currentTarget.dataset.id
    const index = e.currentTarget.dataset.index

    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除这个商品吗？',
      confirmColor: '#ff4444',
      success: (res) => {
        if (res.confirm) {
          this.deleteProduct(productId, index)
        }
      }
    })
  },

  // 执行删除
  deleteProduct(productId, index) {
    wx.showLoading({ title: '删除中...' })

    app.request({
      url: `/api/products/${productId}/`,
      method: 'DELETE'
    }).then(() => {
      wx.hideLoading()
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      })
      
      // 从列表中移除
      const products = this.data.products
      products.splice(index, 1)
      this.setData({ products })
    }).catch(err => {
      wx.hideLoading()
      console.error('删除失败', err)
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      })
    })
  },

  // 切换上下架
  onToggleStatus(e) {
    const productId = e.currentTarget.dataset.id
    const index = e.currentTarget.dataset.index
    const currentStatus = e.currentTarget.dataset.status

    const actionText = currentStatus === 'available' ? '下架' : '上架'

    wx.showModal({
      title: `确认${actionText}`,
      content: `确定要${actionText}这个商品吗？`,
      success: (res) => {
        if (res.confirm) {
          this.toggleStatus(productId, index)
        }
      }
    })
  },

  // 执行切换上下架
  toggleStatus(productId, index) {
    wx.showLoading({ title: '处理中...' })

    app.request({
      url: `/api/products/${productId}/toggle_status/`,
      method: 'POST'
    }).then(res => {
      wx.hideLoading()
      wx.showToast({
        title: '操作成功',
        icon: 'success'
      })

      // 更新列表中的状态
      const products = this.data.products
      products[index].status = res.status
      this.setData({ products })
    }).catch(err => {
      wx.hideLoading()
      console.error('操作失败', err)
      wx.showToast({
        title: '操作失败',
        icon: 'none'
      })
    })
  },

  // 获取状态文本
  getStatusText(status) {
    const statusMap = {
      'available': '在售',
      'sold': '已售',
      'reserved': '已预订',
      'offline': '已下架'
    }
    return statusMap[status] || status
  },

  // 获取状态颜色
  getStatusColor(status) {
    const colorMap = {
      'available': '#52c41a',
      'sold': '#999',
      'reserved': '#faad14',
      'offline': '#ff4d4f'
    }
    return colorMap[status] || '#999'
  }
})
