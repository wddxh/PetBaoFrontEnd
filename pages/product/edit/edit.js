// pages/product/edit/edit.js
const app = getApp()

Page({
  data: {
    productId: null,
    product: null,
    images: [],
    oldImages: [], // 保存原有图片
    categories: [],
    categoryIndex: -1,
    allSpecies: [], // 所有物种列表
    species: [], // 当前分类下的物种列表（受分类限制）
    speciesIndex: -1, // 选中的物种索引
    sexOptions: [
      { label: '雄性', value: 'male' },
      { label: '雌性', value: 'female' },
      { label: '未知', value: 'unknown' }
    ],
    sexIndex: -1,
    isUpdating: false,
    geneTags: [], // 可用的基因标签列表
    selectedGeneTags: [], // 已选择的基因标签ID
    selectedGeneTagNames: [] // 已选择的基因标签名称（用于显示）
  },

  onLoad(options) {
    const productId = options.id
    if (productId) {
      this.setData({ productId })
      this.loadCategories()
      this.loadSpecies()
      this.loadProduct(productId)
    }
  },

  loadCategories() {
    app.request({
      url: '/api/categories/'
    }).then(res => {
      this.setData({
        categories: res.results || res
      })
    }).catch(err => {
      console.error('加载分类失败', err)
    })
  },

  loadSpecies() {
    app.request({
      url: '/api/species/',
      needAuth: false
    }).then(res => {
      this.setData({
        allSpecies: res.results || res
      })
    }).catch(err => {
      console.error('加载物种失败', err)
    })
  },

  loadProduct(productId) {
    wx.showLoading({ title: '加载中...' })
    
    app.request({
      url: `/api/products/${productId}/`
    }).then(res => {
      wx.hideLoading()
      
      // 设置商品数据
      const images = res.images?.map(img => img.image_url) || []
      const categoryIndex = this.data.categories.findIndex(c => c.id === res.category?.id)
      
      // 根据分类过滤物种
      const filteredSpecies = this.data.allSpecies.filter(sp => sp.category === res.category?.id)
      const speciesIndex = filteredSpecies.findIndex(s => s.id === res.species)
      
      const sexIndex = this.data.sexOptions.findIndex(s => s.value === res.sex)
      
      // 提取已有的基因标签ID和名称（使用中文描述）
      const selectedGeneTags = res.gene_tags?.map(tag => tag.id) || []
      const selectedGeneTagNames = res.gene_tags?.map(tag => tag.description || tag.name) || []
      
      this.setData({
        product: res,
        images: images,
        oldImages: [...images], // 保存原图片列表
        categoryIndex: categoryIndex >= 0 ? categoryIndex : -1,
        species: filteredSpecies,
        speciesIndex: speciesIndex >= 0 ? speciesIndex : -1,
        sexIndex: sexIndex >= 0 ? sexIndex : -1,
        selectedGeneTags: selectedGeneTags,
        selectedGeneTagNames: selectedGeneTagNames
      })
      
      // 加载该物种的基因标签
      if (res.species) {
        this.loadGeneTags(res.species)
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('加载商品失败', err)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    })
  },

  onChooseImage() {
    wx.chooseImage({
      count: 9 - this.data.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.uploadImages(res.tempFilePaths)
      }
    })
  },

  uploadImages(tempFilePaths) {
    wx.showLoading({ title: '上传中...' })
    
    const uploadPromises = tempFilePaths.map(filePath => {
      return this.uploadSingleImage(filePath)
    })

    Promise.all(uploadPromises)
      .then(cloudPaths => {
        wx.hideLoading()
        this.setData({
          images: [...this.data.images, ...cloudPaths]
        })
        wx.showToast({
          title: `成功上传${cloudPaths.length}张图片`,
          icon: 'success'
        })
      })
      .catch(err => {
        wx.hideLoading()
        console.error('上传图片失败', err)
        wx.showToast({
          title: '上传失败',
          icon: 'none'
        })
      })
  },

  uploadSingleImage(filePath) {
    return new Promise((resolve, reject) => {
      const timestamp = Date.now()
      const random = Math.floor(Math.random() * 10000)
      const suffix = filePath.match(/\.\w+$/)?.[0] || '.jpg'
      const cloudPath = `products/${timestamp}_${random}${suffix}`

      wx.cloud.uploadFile({
        cloudPath: cloudPath,
        filePath: filePath,
        success: res => {
          resolve(res.fileID)
        },
        fail: err => {
          reject(err)
        }
      })
    })
  },

  onDeleteImage(e) {
    const index = e.currentTarget.dataset.index
    const images = this.data.images
    const fileID = images[index]
    
    // 只删除新上传的图片（不在原图片列表中的）
    if (fileID && fileID.startsWith('cloud://') && !this.data.oldImages.includes(fileID)) {
      wx.cloud.deleteFile({
        fileList: [fileID]
      })
    }
    
    images.splice(index, 1)
    this.setData({ images })
  },

  onCategoryChange(e) {
    const categoryIndex = parseInt(e.detail.value)
    const categoryId = this.data.categories[categoryIndex].id
    
    // 过滤出该分类下的物种
    const filteredSpecies = this.data.allSpecies.filter(sp => sp.category === categoryId)
    
    this.setData({
      categoryIndex: categoryIndex,
      species: filteredSpecies,
      speciesIndex: -1, // 重置物种选择
      geneTags: [], // 清空基因标签
      selectedGeneTags: [],
      selectedGeneTagNames: []
    })
  },

  onSexChange(e) {
    this.setData({
      sexIndex: parseInt(e.detail.value)
    })
  },

  // 物种选择变化时，加载对应的基因标签
  onSpeciesChange(e) {
    const speciesIndex = parseInt(e.detail.value)
    this.setData({
      speciesIndex: speciesIndex,
      selectedGeneTags: [], // 物种变化时清空已选标签
      selectedGeneTagNames: []
    })
    
    if (speciesIndex >= 0) {
      const speciesId = this.data.species[speciesIndex].id
      this.loadGeneTags(speciesId)
    } else {
      this.setData({
        geneTags: []
      })
    }
  },

  // 加载基因标签
  loadGeneTags(speciesId) {
    app.request({
      url: `/api/gene-tags/?species=${speciesId}`,
      needAuth: false
    }).then(res => {
      this.setData({
        geneTags: res.results || res
        // 注意：不清空selectedGeneTags，保留已选择的标签
      })
    }).catch(err => {
      console.error('加载基因标签失败', err)
    })
  },

  // 切换基因标签选择状态
  onToggleGeneTag(e) {
    const tagId = e.currentTarget.dataset.id
    const tagName = e.currentTarget.dataset.name
    let selectedGeneTags = [...this.data.selectedGeneTags]
    let selectedGeneTagNames = [...this.data.selectedGeneTagNames]
    const index = selectedGeneTags.indexOf(tagId)
    
    if (index > -1) {
      // 已选中，则取消选择
      selectedGeneTags.splice(index, 1)
      selectedGeneTagNames.splice(index, 1)
    } else {
      // 未选中，则添加
      selectedGeneTags.push(tagId)
      selectedGeneTagNames.push(tagName)
    }
    
    this.setData({ 
      selectedGeneTags,
      selectedGeneTagNames
    })
  },

  onSubmit(e) {
    const formData = e.detail.value
    
    // 验证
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
    if (this.data.speciesIndex < 0) {
      wx.showToast({ title: '请选择物种', icon: 'none' })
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
      species: this.data.species[this.data.speciesIndex].id, // 物种ID
      morph: this.data.selectedGeneTagNames.join(', ') || '', // 使用选中的基因标签名称
      age: formData.age || '',
      sex: this.data.sexOptions[this.data.sexIndex].value,
      price: parseFloat(formData.price),
      category: this.data.categories[this.data.categoryIndex].id,
      images: this.data.images,
      gene_tag_ids: this.data.selectedGeneTags // 基因标签ID列表
    }

    wx.showLoading({ title: '更新中...' })

    app.request({
      url: `/api/products/${this.data.productId}/`,
      method: 'PUT',
      data: data
    }).then(res => {
      wx.hideLoading()
      this.setData({ isUpdating: true })
      wx.showToast({
        title: '更新成功',
        icon: 'success'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }).catch(err => {
      wx.hideLoading()
      console.error('更新失败', err)
      wx.showToast({
        title: '更新失败',
        icon: 'none'
      })
    })
  },

  onUnload() {
    // 如果没有成功更新，删除新上传的图片
    if (!this.data.isUpdating) {
      const newImages = this.data.images.filter(img => 
        img.startsWith('cloud://') && !this.data.oldImages.includes(img)
      )
      if (newImages.length > 0) {
        wx.cloud.deleteFile({
          fileList: newImages
        })
      }
    }
  }
})
