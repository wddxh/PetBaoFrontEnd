// pages/product/publish/publish.js
const app = getApp()

Page({
  data: {
    images: [],
    categories: [],
    categoryIndex: -1,
    sexOptions: [
      { label: '雄性', value: 'male' },
      { label: '雌性', value: 'female' },
      { label: '未知', value: 'unknown' }
    ],
    sexIndex: -1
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

  onChooseImage() {
    wx.chooseImage({
      count: 9 - this.data.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        // TODO: 上传图片到服务器
        // 这里暂时使用本地临时路径
        const tempFilePaths = res.tempFilePaths
        this.setData({
          images: [...this.data.images, ...tempFilePaths]
        })
      }
    })
  },

  onDeleteImage(e) {
    const index = e.currentTarget.dataset.index
    const images = this.data.images
    images.splice(index, 1)
    this.setData({ images })
  },

  onCategoryChange(e) {
    this.setData({
      categoryIndex: parseInt(e.detail.value)
    })
  },

  onSexChange(e) {
    this.setData({
      sexIndex: parseInt(e.detail.value)
    })
  },

  onSubmit(e) {
    const formData = e.detail.value
    
    // 验证必填项
    if (this.data.images.length === 0) {
      wx.showToast({ title: '请上传商品图片', icon: 'none' })
      return
    }
    if (!formData.title) {
      wx.showToast({ title: '请输入标题', icon: 'none' })
      return
    }
    if (this.data.categoryIndex < 0) {
      wx.showToast({ title: '请选择分类', icon: 'none' })
      return
    }
    if (!formData.species) {
      wx.showToast({ title: '请输入物种', icon: 'none' })
      return
    }
    if (this.data.sexIndex < 0) {
      wx.showToast({ title: '请选择性别', icon: 'none' })
      return
    }
    if (!formData.price) {
      wx.showToast({ title: '请输入价格', icon: 'none' })
      return
    }
    if (!formData.description) {
      wx.showToast({ title: '请输入详细描述', icon: 'none' })
      return
    }

    // 构建提交数据
    const data = {
      title: formData.title,
      description: formData.description,
      species: formData.species,
      morph: formData.morph || '',
      age: formData.age || '',
      sex: this.data.sexOptions[this.data.sexIndex].value,
      price: parseFloat(formData.price),
      category: this.data.categories[this.data.categoryIndex].id,
      images: this.data.images // TODO: 应该是上传后的URL
    }

    wx.showLoading({ title: '发布中...' })

    app.request({
      url: '/api/products/',
      method: 'POST',
      data: data
    }).then(res => {
      wx.hideLoading()
      wx.showToast({
        title: '发布成功',
        icon: 'success'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }).catch(err => {
      wx.hideLoading()
      console.error('发布失败', err)
      wx.showToast({
        title: '发布失败',
        icon: 'none'
      })
    })
  }
})
