<template>
  <view class="product-page">
    <view class="custom-nav">
      <view class="nav-left">
        <text class="nav-icon" @tap="back">‹</text>
        <text class="nav-title">佛缘香阁</text>
      </view>
    </view>

    <view class="product-layout">
      <scroll-view scroll-y class="side">
        <view
          v-for="category in categories"
          :key="category.name"
          class="side-item"
          :class="{ active: activeCategory === category.name }"
          @tap="selectCategory(category.name)"
        >
          <text>{{ category.name }}</text>
        </view>
      </scroll-view>

      <scroll-view scroll-y class="goods">
        <view class="category-head">
          <text class="category-title">{{ activeCategory }}</text>
          <text class="category-desc">{{ activeDescription }}</text>
        </view>
        <view class="goods-list">
          <view v-for="product in filteredProducts" :key="product._id" class="goods-card" @tap="goDetail(product)">
            <image class="goods-image" :src="product.image" mode="aspectFill" />
            <view class="goods-info">
              <view>
                <text class="goods-name">{{ product.name }}</text>
                <text class="goods-desc">{{ product.description }}</text>
              </view>
              <view class="goods-bottom">
                <text class="price"><text class="yuan">¥</text>{{ money(product.price) }}</text>
                <button class="add-btn" @tap.stop="add(product)">+</button>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <view class="bottom-nav">
      <view class="bottom-item" @tap="goHome"><text class="bottom-symbol">⌂</text>首页</view>
      <view class="bottom-item active"><text class="bottom-symbol">香</text>商品</view>
      <view class="bottom-item" @tap="goOrders"><text class="bottom-symbol">单</text>我的订单</view>
      <view class="bottom-item" @tap="goProfile"><text class="bottom-symbol">我</text>我的</view>
    </view>
    <FloatingCart />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { categories as fallbackCategories, categoryDescriptions } from '../../common/config.js'
import { fetchProducts, fetchShopConfig } from '../../common/api.js'
import { addToCart } from '../../common/cart.js'
import FloatingCart from '../../components/floating-cart/floating-cart.vue'

const categories = ref(fallbackCategories)
const activeCategory = ref(fallbackCategories[0].name)
const products = ref([])

const filteredProducts = computed(() => products.value.filter((item) => item.category === activeCategory.value))
const activeDescription = computed(() => {
  const category = categories.value.find((item) => item.name === activeCategory.value)
  return category && category.description ? category.description : categoryDescriptions[activeCategory.value]
})

onLoad((query) => {
  if (query.category) activeCategory.value = decodeURIComponent(query.category)
})

onShow(async () => {
  const shop = await fetchShopConfig()
  categories.value = normalizeCategories(shop.categories)
  if (!categories.value.some((item) => item.name === activeCategory.value)) {
    activeCategory.value = categories.value[0] ? categories.value[0].name : ''
  }
  products.value = await fetchProducts({ is_on_sale: true })
  uni.$emit('cart-updated')
})

function selectCategory(category) {
  activeCategory.value = category
}

function add(product) {
  addToCart(product)
  uni.$emit('cart-updated')
  uni.showToast({ title: '已加入', icon: 'success' })
}

function goDetail(product) {
  uni.navigateTo({ url: `/pages/product-detail/product-detail?id=${product._id}` })
}

function back() {
  uni.navigateBack({ fail: goHome })
}

function goHome() {
  uni.reLaunch({ url: '/pages/index/index' })
}

function goOrders() {
  uni.navigateTo({ url: '/pages/orders/orders' })
}

function goProfile() {
  uni.navigateTo({ url: '/pages/profile/profile' })
}

function money(value) {
  const amount = Number(value || 0)
  return amount.toFixed(2).replace(/\.?0+$/, '')
}

function normalizeCategories(list) {
  const source = Array.isArray(list) && list.length ? list : fallbackCategories
  return source
    .filter((category) => category.is_enabled !== false)
    .sort((a, b) => Number(a.sort || 0) - Number(b.sort || 0))
}
</script>

<style scoped lang="scss">
.product-page {
  min-height: 100vh;
  background: #fff8ef;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.product-layout {
  display: flex;
  height: calc(100vh - 156rpx);
  padding-bottom: calc(118rpx + env(safe-area-inset-bottom));
}

.side {
  width: 176rpx;
  height: 100%;
  background: #fbf3e4;
}

.side-item {
  position: relative;
  min-height: 126rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 18rpx;
  color: #59413d;
  text-align: center;
  font-size: 26rpx;
  line-height: 1.5;
  font-weight: 700;
}

.side-item.active {
  color: #9e2016;
  background: #fff8ef;
  font-weight: 900;
}

.side-item.active::before {
  content: "";
  position: absolute;
  left: 0;
  top: 30rpx;
  bottom: 30rpx;
  width: 8rpx;
  border-radius: 0 999rpx 999rpx 0;
  background: #9e2016;
}

.goods {
  flex: 1;
  height: 100%;
  padding: 34rpx 24rpx;
}

.category-head {
  margin-bottom: 28rpx;
}

.category-title,
.category-desc {
  display: block;
}

.category-title {
  font-size: 38rpx;
  font-weight: 900;
}

.category-desc {
  margin-top: 6rpx;
  color: #59413d;
  font-size: 22rpx;
  line-height: 1.6;
}

.goods-list {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  padding-bottom: 42rpx;
}

.goods-card {
  display: flex;
  gap: 24rpx;
  padding: 18rpx;
  border-radius: 24rpx;
  background: #fbf3e4;
}

.goods-image {
  width: 208rpx;
  height: 208rpx;
  flex-shrink: 0;
  border-radius: 20rpx;
  background: #efe7d9;
}

.goods-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 4rpx 0;
}

.goods-name,
.goods-desc {
  display: block;
}

.goods-name {
  color: #1e1b13;
  font-size: 30rpx;
  font-weight: 900;
}

.goods-desc {
  margin-top: 8rpx;
  color: #59413d;
  font-size: 22rpx;
  line-height: 1.55;
}

.goods-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
  background: #c0392b;
  font-size: 38rpx;
  font-weight: 700;
  line-height: 1;
}
</style>
