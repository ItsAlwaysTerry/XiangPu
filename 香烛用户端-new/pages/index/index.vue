<template>
  <view class="safe-page">
    <view class="custom-nav">
      <view class="nav-left">
        <text class="nav-title">{{ shop.shop_name }}</text>
      </view>
    </view>

    <view class="content">
      <view class="banner">
        <image v-if="heroImage" class="banner-img" :src="heroImage" mode="aspectFill" />
        <view class="banner-mask">
          <text class="banner-kicker">{{ shop.hero_kicker }}</text>
          <text class="banner-title">{{ shop.hero_title }}</text>
          <text class="banner-notice">{{ shop.notice }}</text>
        </view>
      </view>

      <scroll-view scroll-x class="category-scroll" show-scrollbar="false">
        <view class="category-row">
          <view
            v-for="category in categories"
            :key="category.name"
            class="category-item"
            @tap="goProducts(category.name)"
          >
            <view class="category-icon" :class="{ active: category.name === firstCategoryName }">
              <text>{{ category.icon }}</text>
            </view>
            <text class="category-name" :class="{ active: category.name === firstCategoryName }">{{ category.name }}</text>
          </view>
        </view>
      </scroll-view>

      <view class="section-head">
        <text class="section-title">匠心优选</text>
        <text class="section-link" @tap="goProducts()">查看全部 ›</text>
      </view>

      <view class="product-grid">
        <view v-for="product in products" :key="product._id" class="product-card" @tap="goDetail(product)">
          <image class="product-image" :src="product.image" mode="aspectFill" />
          <view class="product-info">
            <text class="product-name">{{ product.name }}</text>
            <view class="product-bottom">
              <text class="price"><text class="yuan">¥</text>{{ money(product.price) }}</text>
              <button class="add-btn" @tap.stop="add(product)">+</button>
            </view>
          </view>
        </view>
      </view>
    </view>

    <FloatingCart />

    <view class="bottom-nav">
      <view class="bottom-item active"><text class="bottom-symbol">⌂</text>首页</view>
      <view class="bottom-item" @tap="goProducts()"><text class="bottom-symbol">香</text>商品</view>
      <view class="bottom-item" @tap="goOrders"><text class="bottom-symbol">单</text>我的订单</view>
      <view class="bottom-item" @tap="goProfile"><text class="bottom-symbol">我</text>我的</view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { categories as fallbackCategories, fallbackShop } from '../../common/config.js'
import { fetchProducts, fetchShopConfig } from '../../common/api.js'
import { addToCart } from '../../common/cart.js'
import FloatingCart from '../../components/floating-cart/floating-cart.vue'

const shop = ref({ ...fallbackShop, hero_image: '' })
const products = ref([])
const categories = ref(fallbackCategories)
const firstCategoryName = computed(() => categories.value[0] ? categories.value[0].name : '')
const heroImage = computed(() => {
  const image = String(shop.value.hero_image || '')
  return image && image !== '/static/logo.png' ? image : ''
})

onShow(async () => {
  try {
    const config = await fetchShopConfig()
    shop.value = { ...fallbackShop, ...config }
    categories.value = normalizeCategories(shop.value.categories).slice(0, 5)
    const allProducts = await fetchProducts({ is_on_sale: true })
    const sourceProducts = Array.isArray(allProducts) ? allProducts : []
    const featured = sourceProducts
      .filter((product) => product.is_featured)
      .sort((a, b) => Number(a.featured_sort || 0) - Number(b.featured_sort || 0))
    products.value = (featured.length ? featured : sourceProducts).slice(0, 6)
  } catch (error) {
    console.warn('首页数据加载失败，使用默认内容', error)
    shop.value = { ...fallbackShop, hero_image: '' }
    categories.value = fallbackCategories
    products.value = []
  } finally {
    uni.$emit('cart-updated')
  }
})

function add(product) {
  addToCart(product)
  uni.$emit('cart-updated')
  uni.showToast({ title: '已加入', icon: 'success' })
}

function goProducts(category = '') {
  uni.navigateTo({ url: `/pages/products/products${category ? `?category=${encodeURIComponent(category)}` : ''}` })
}

function goDetail(product) {
  uni.navigateTo({ url: `/pages/product-detail/product-detail?id=${product._id}` })
}

function goOrders() {
  uni.navigateTo({ url: '/pages/orders/orders' })
}

function goProfile() {
  uni.navigateTo({ url: '/pages/profile/profile' })
}

function normalizeCategories(list) {
  const source = Array.isArray(list) && list.length ? list : fallbackCategories
  return source
    .filter((category) => category.is_enabled !== false)
    .sort((a, b) => Number(a.sort || 0) - Number(b.sort || 0))
}

function money(value) {
  const amount = Number(value || 0)
  return amount.toFixed(2).replace(/\.?0+$/, '')
}
</script>

<style scoped lang="scss">
.nav-left {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.content {
  width: 100%;
  max-width: 100vw;
  min-height: calc(100vh - 178rpx);
  box-sizing: border-box;
  padding: 0 30rpx calc(220rpx + env(safe-area-inset-bottom)) 22rpx;
  overflow-x: hidden;
}

.banner {
  position: relative;
  overflow: hidden;
  height: 386rpx;
  width: 100%;
  box-sizing: border-box;
  margin-top: 12rpx;
  border-radius: 48rpx;
  background: linear-gradient(135deg, #5f2a23 0%, #9e2016 54%, #d7a24a 100%);
  box-shadow: 0 20rpx 52rpx rgba(30, 27, 19, 0.06);
}

.banner-img,
.banner-mask {
  width: 100%;
  height: 100%;
}

.banner-mask {
  position: absolute;
  left: 0;
  top: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 44rpx 54rpx 44rpx 40rpx;
  background: linear-gradient(to top, rgba(30, 27, 19, 0.48), rgba(30, 27, 19, 0.02));
}

.banner-kicker {
  color: rgba(255, 255, 255, 0.76);
  font-size: 22rpx;
  letter-spacing: 4rpx;
  margin-bottom: 10rpx;
}

.banner-title {
  color: #fff;
  font-size: 42rpx;
  font-weight: 900;
}

.banner-notice {
  color: rgba(255, 255, 255, 0.82);
  font-size: 24rpx;
  margin-top: 12rpx;
}

.category-scroll {
  width: 100%;
  margin: 36rpx 0 52rpx;
  white-space: nowrap;
}

.category-row {
  display: flex;
  gap: 32rpx;
  padding: 0 0 0 2rpx;
}

.category-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
}

.category-icon {
  width: 108rpx;
  height: 108rpx;
  border-radius: 999rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #59413d;
  background: #efe7d9;
  font-size: 34rpx;
  font-weight: 900;
}

.category-icon.active {
  color: #fff;
  background: #c0392b;
  box-shadow: 0 18rpx 42rpx rgba(158, 32, 22, 0.16);
}

.category-name {
  color: #59413d;
  font-size: 24rpx;
  font-weight: 700;
}

.category-name.active {
  color: #9e2016;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 24rpx;
  margin-bottom: 24rpx;
  padding-right: 8rpx;
}

.section-title {
  font-size: 38rpx;
  font-weight: 900;
}

.section-link {
  color: #9e2016;
  font-size: 24rpx;
  font-weight: 700;
}

.product-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24rpx;
  width: 100%;
  box-sizing: border-box;
  padding-bottom: 0;
}

.product-card {
  min-width: 0;
  overflow: hidden;
  background: #fbf3e4;
  border-radius: 28rpx;
}

.product-image {
  width: 100%;
  height: 250rpx;
  display: block;
  background: #efe7d9;
}

.product-info {
  padding: 20rpx 26rpx 20rpx 20rpx;
}

.product-name {
  height: 42rpx;
  color: #1e1b13;
  font-size: 26rpx;
  font-weight: 800;
  overflow: hidden;
}

.product-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 16rpx;
}

.yuan {
  font-size: 22rpx;
}

.add-btn {
  width: 58rpx;
  height: 58rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  color: #fff;
  background: #9e2016;
  font-size: 38rpx;
  box-shadow: 0 14rpx 32rpx rgba(158, 32, 22, 0.22);
  line-height: 1;
}

</style>
