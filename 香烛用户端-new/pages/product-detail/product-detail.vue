<template>
  <view class="detail-page">
    <view class="detail-nav">
      <button class="back-btn" @tap="back">‹</button>
      <text class="nav-title">商品详情</text>
    </view>

    <scroll-view scroll-y class="detail-body">
      <image v-if="mainImage" class="hero" :src="mainImage" mode="aspectFill" />
      <view v-else class="hero placeholder-hero">
        <text class="placeholder-mark">香</text>
        <text class="placeholder-text">商家暂未上传商品图片</text>
      </view>
      <view class="info-card">
        <text class="category">{{ product.category }}</text>
        <text class="name">{{ product.name || '商品暂不可用' }}</text>
        <view class="price-line">
          <text class="yuan">¥</text>
          <text class="price">{{ money(product.price) }}</text>
        </view>
        <text class="description">{{ product.description || '商家暂未填写商品介绍。' }}</text>
      </view>

      <view class="detail-section">
        <text class="section-title">商品图文</text>
        <image
          v-for="(image, index) in detailImages"
          :key="`${image}-${index}`"
          class="detail-image"
          :src="image"
          mode="widthFix"
        />
        <view v-if="!detailImages.length" class="empty-detail">
          <text class="placeholder-mark small">图</text>
          <text>商家暂未添加更多图文详情</text>
        </view>
      </view>
    </scroll-view>

    <view class="detail-bar">
      <button class="ghost-btn" @tap="add">加入购物车</button>
      <button class="primary-btn buy-btn" @tap="buyNow">立即购买</button>
    </view>

    <FloatingCart />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchProductDetail } from '../../common/api.js'
import { addToCart } from '../../common/cart.js'
import FloatingCart from '../../components/floating-cart/floating-cart.vue'

const product = ref({})

const mainImage = computed(() => product.value.image || '')
const detailImages = computed(() => {
  const images = Array.isArray(product.value.detail_images) ? product.value.detail_images : []
  return images.filter(Boolean)
})

onLoad(async (query) => {
  product.value = await fetchProductDetail(query.id) || {}
  uni.$emit('cart-updated')
})

function add() {
  if (!product.value._id) return
  addToCart(product.value)
  uni.$emit('cart-updated')
  uni.showToast({ title: '已加入', icon: 'success' })
}

function buyNow() {
  if (!product.value._id) return
  const item = {
    product_id: product.value._id,
    name: product.value.name,
    price: Number(product.value.price || 0),
    image: product.value.image,
    category: product.value.category,
    quantity: 1
  }
  uni.setStorageSync('mxg_checkout_items', [item])
  uni.navigateTo({ url: '/pages/checkout/checkout' })
}

function back() {
  uni.navigateBack({ fail: () => uni.navigateTo({ url: '/pages/products/products' }) })
}

function money(value) {
  const amount = Number(value || 0)
  return amount.toFixed(2).replace(/\.?0+$/, '')
}
</script>

<style scoped lang="scss">
.detail-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #fff8ef;
}

.detail-nav {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  z-index: 70;
  display: flex;
  align-items: center;
  gap: 20rpx;
  min-height: 112rpx;
  padding: 48rpx 28rpx 16rpx;
  background: rgba(255, 248, 239, 0.92);

}

.back-btn {
  width: 66rpx;
  height: 66rpx;
  padding: 0;
  color: #1e1b13;
  background: #efe7d9;
  border-radius: 999rpx;
  line-height: 60rpx;
  font-size: 52rpx;
  font-weight: 900;
}

.nav-title {
  color: #1e1b13;
  font-size: 30rpx;
  font-weight: 900;
}

.detail-body {
  position: absolute;
  top: 176rpx; /* detail-nav 的高度 */
  left: 0;
  right: 0;
  bottom: calc(136rpx + env(safe-area-inset-bottom)); /* detail-bar 的高度 */
}

.hero {
  width: 100%;
  height: 620rpx;
  background: #efe7d9;
}

.placeholder-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #9e2016;
  background: linear-gradient(135deg, #efe7d9, #fbf3e4);
}

.placeholder-mark {
  width: 112rpx;
  height: 112rpx;
  border-radius: 999rpx;
  text-align: center;
  line-height: 112rpx;
  color: #fff;
  background: #9e2016;
  font-size: 54rpx;
  font-weight: 900;
}

.placeholder-mark.small {
  width: 80rpx;
  height: 80rpx;
  line-height: 80rpx;
  font-size: 38rpx;
}

.placeholder-text {
  margin-top: 22rpx;
  color: #59413d;
  font-size: 26rpx;
  font-weight: 900;
}

.info-card {
  margin: -54rpx 28rpx 34rpx;
  padding: 34rpx;
  position: relative;
  background: #fbf3e4;
  border-radius: 38rpx;
  box-shadow: 0 22rpx 60rpx rgba(30, 27, 19, 0.06);
}

.category {
  color: #9e2016;
  font-size: 24rpx;
  font-weight: 900;
}

.name,
.description,
.section-title,
.muted {
  display: block;
}

.name {
  margin-top: 12rpx;
  color: #1e1b13;
  font-size: 44rpx;
  font-weight: 900;
  line-height: 1.28;
}

.price-line {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
  margin-top: 22rpx;
}

.yuan,
.price {
  color: #9e2016;
  font-weight: 900;
}

.yuan {
  font-size: 30rpx;
}

.price {
  font-size: 62rpx;
}

.stock {
  margin-left: 18rpx;
  color: #59413d;
  font-size: 24rpx;
}

.description {
  margin-top: 18rpx;
  color: #59413d;
  font-size: 28rpx;
  line-height: 1.7;
}

.detail-section {
  padding: 0 28rpx 40rpx;
}

.section-title {
  margin-bottom: 22rpx;
  font-size: 36rpx;
  font-weight: 900;
}

.detail-image {
  width: 100%;
  margin-bottom: 24rpx;
  border-radius: 28rpx;
  background: #efe7d9;
}

.empty-detail {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18rpx;
  min-height: 180rpx;
  color: #59413d;
  background: #fbf3e4;
  border-radius: 28rpx;
  font-size: 26rpx;
  font-weight: 900;
}

.detail-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 55;
  display: flex;
  gap: 18rpx;
  padding: 22rpx 28rpx calc(28rpx + env(safe-area-inset-bottom));
  background: rgba(251, 243, 228, 0.96);

  border-radius: 38rpx 38rpx 0 0;
}

.ghost-btn,
.buy-btn {
  flex: 1;
  height: 86rpx;
  border-radius: 999rpx;
  font-weight: 900;
}

.ghost-btn {
  color: #9e2016;
  background: #efe7d9;
}
</style>