// app.js
const config = require('./config.js')

App({
  globalData: {
    userInfo: null,
    cloudEnv: config.cloudEnv,
    cloudContainerName: config.cloudContainerName
  },

  onLaunch() {
    // 初始化云开发环境
    if (wx.cloud) {
      wx.cloud.init({
        traceUser: true,
        env: this.globalData.cloudEnv
      })
      
      console.log('☁️ 云托管模式')
      console.log('环境:', this.globalData.cloudEnv)
      console.log('服务:', this.globalData.cloudContainerName)
    } else {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    }

    // 检查本地存储的用户信息
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.globalData.userInfo = userInfo
    }
  },

  // 登录方法 - 必须在用户点击事件中调用
  login() {
    return new Promise((resolve, reject) => {
      // 获取用户授权信息（需要用户点击触发）
      wx.getUserProfile({
        desc: '用于完善用户资料',
        success: userRes => {
          const { nickName, avatarUrl } = userRes.userInfo
          
          // 云开发会自动在后端注入 X-WX-OPENID
          wx.cloud.callContainer({
            config: { env: this.globalData.cloudEnv },
            path: '/api/auth/wechat-login/',
            method: 'POST',
            header: { 
              'Content-Type': 'application/json',
              'X-WX-SERVICE': this.globalData.cloudContainerName,
              'X-WX-SOURCE': 'wx-open'
            },
            data: {
              nickname: nickName,
              avatar: avatarUrl
            },
            success: backendRes => {
              if (backendRes.statusCode === 200) {
                const { user } = backendRes.data
                
                // 保存用户信息
                this.globalData.userInfo = user
                wx.setStorageSync('userInfo', user)
                
                resolve(user)
              } else {
                reject(backendRes.data)
              }
            },
            fail: err => {
              console.error('登录失败:', err)
              reject(err)
            }
          })
        },
        fail: err => {
          reject(err)
        }
      })
    })
  },

  // 检查登录状态
  checkLogin() {
    return !!this.globalData.userInfo
  },

  // 退出登录
  logout() {
    this.globalData.userInfo = null
    wx.removeStorageSync('userInfo')
  },

  // API请求封装 - 统一使用 wx.cloud.callContainer
  request(options) {
    return new Promise((resolve, reject) => {
      const { url, method = 'GET', data = {} } = options
      
      wx.cloud.callContainer({
        config: { env: this.globalData.cloudEnv },
        path: url,
        method: method,
        header: { 
          'Content-Type': 'application/json',
          'X-WX-SERVICE': this.globalData.cloudContainerName
        },
        data: data,
        success: res => {
          // 2xx 状态码都认为是成功
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data)
          } else if (res.statusCode === 401) {
            // 未授权，需要重新登录
            this.logout()
            wx.showToast({
              title: '请重新登录',
              icon: 'none'
            })
            reject(new Error('未授权'))
          } else {
            reject(res.data)
          }
        },
        fail: err => {
          console.error('请求失败:', err)
          reject(err)
        }
      })
    })
  }
})
