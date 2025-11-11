// 环境配置文件
// 修改 isDev 来切换开发/生产环境

// ============================================
// 🔧 修改这里切换环境
// ============================================
const isDev = false  // true=开发环境, false=生产环境
// ============================================

// 开发环境配置（本地 container）
const devConfig = {
  cloudEnv: 'prod-0g2u22uhd1ea261f',  // 云开发环境ID
  cloudContainerName: 'petbaobackend'  // 本地 attach 的 container 名称
}

// 生产环境配置（云托管）
const prodConfig = {
  cloudEnv: 'prod-0g2u22uhd1ea261f',  // 云开发环境ID
  cloudContainerName: 'django-bz8t'  // 云托管服务名称
}

// 导出当前环境配置
module.exports = isDev ? devConfig : prodConfig
