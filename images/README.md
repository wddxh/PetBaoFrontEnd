# 图片资源目录

## 所需图片

### Banner 图片
- `banner1.jpg` - 首页轮播图1 (建议尺寸: 750x400px)
- `banner2.jpg` - 首页轮播图2 (建议尺寸: 750x400px)

### 占位图
- `placeholder.png` - 商品无图片时的占位图 (建议尺寸: 300x300px)

## 添加图片步骤

1. 准备好您的图片文件
2. 将图片复制到 `PetBaoFrontend/images/` 目录
3. 在 WXML 中引用: `<image src="/images/your-image.jpg" />`

## 图片格式要求

- 支持格式: `.jpg`, `.png`, `.gif`, `.webp`
- 建议使用压缩后的图片以提高加载速度
- Banner 图片建议宽度 750px (对应小程序屏幕宽度)

## 临时解决方案

如果暂时没有图片，可以：

1. **使用网络图片**: 
   ```xml
   <image src="https://via.placeholder.com/750x400" />
   ```

2. **使用纯色背景**:
   修改 `pages/index/index.wxml`，暂时隐藏 banner:
   ```xml
   <!-- 注释掉 banner 部分 -->
   <!--
   <view class="banner">
     ...
   </view>
   -->
   ```

3. **下载免费图片**:
   - [Unsplash](https://unsplash.com/) - 免费高质量图片
   - [Pexels](https://www.pexels.com/) - 免费图片和视频
   - 搜索关键词: reptile, lizard, snake, turtle 等
