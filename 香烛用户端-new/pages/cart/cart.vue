<template>
  <view class="safe-page">
    <view class="custom-nav">
      <view class="nav-left">
        <text class="nav-icon" @tap="back">‹</text>
        <text class="nav-title">购物车</text>
      </view>
      <text class="nav-icon" @tap="clear">清</text>
    </view>

    <view class="page-body">
      <view class="notice">本店提供同城配送，货到付款</view>

      <view v-if="items.length === 0" class="empty">
        <text class="empty-icon">篮</text>
        <text class="empty-title">购物车还是空的</text>
        <button class="primary-btn empty-btn" @tap="goProducts">去选购</button>
      </view>

      <view v-else class="cart-list">
        <view v-for="item in items" :key="item.product_id" class="cart-card">
          <button class="check" :class="{ active: selectedMap[item.product_id] }" @tap="toggle(item.product_id)">
            <text v-if="selectedMap[item.product_id]">✓</text>
          </button>
          <image class="cart-image" :src="item.image" mode="aspectFill" />
          <view class="cart-info">
            <text class="cart-name">{{ item.name }}</text>
            <text class="cart-spec">{{ item.category }} · 货到付款</text>
            <view class="cart-bottom">
              <text class="price">¥{{ money(item.price) }}</text>
              <view class="stepper">
                <button @tap="changeQty(item, -1)">−</button>
                <text>{{ item.quantity }}</text>
                <button @tap="changeQty(item, 1)">+</button>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="items.length" class="settle-bar">
      <view class="select-all" @tap="toggleAll">
        <view class="check small" :class="{ active: allSelected }"><text v-if="allSelected">✓</text></view>
        <text>全选</text>
      </view>
      <view class="settle-right">
        <view class="total">
          <text class="muted">合计</text>
          <text class="price">¥{{ money(total) }}</text>
        </view>
        <button class="primary-btn settle-btn" @tap="checkout">去下单</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { cartTotal, getCart, setCart, updateQuantity } from '../../common/cart.js'

const items = ref([])
const selectedMap = reactive({})

const selectedItems = computed(() => items.value.filter((item) => selectedMap[item.product_id]))
const total = computed(() => cartTotal(selectedItems.value))
const allSelected = computed(() => items.value.length > 0 && selectedItems.value.length === items.value.length)

onShow(() => {
  items.value = getCart()
  items.value.forEach((item) => {
    if (selectedMap[item.product_id] === undefined) selectedMap[item.product_id] = true
  })
})

function toggle(id) {
  selectedMap[id] = !selectedMap[id]
}

function toggleAll() {
  const next = !allSelected.value
  items.value.forEach((item) => {
    selectedMap[item.product_id] = next
  })
}

function changeQty(item, delta) {
  items.value = updateQuantity(item.product_id, item.quantity + delta)
}

function clear() {
  setCart([])
  items.value = []
}

function checkout() {
  if (!selectedItems.value.length) {
    uni.showToast({ title: '请选择商品', icon: 'none' })
    return
  }
  uni.setStorageSync('mxg_checkout_items', selectedItems.value)
  uni.navigateTo({ url: '/pages/checkout/checkout' })
}

function goProducts() {
  uni.navigateTo({ url: '/pages/products/products' })
}

function back() {
  uni.navigateBack({ fail: goProducts })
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

.page-body {
  padding: 28rpx;
}

.notice {
  padding: 24rpx 30rpx;
  color: #9e2016;
  background: #fbf3e4;
  border-radius: 999rpx;
  font-size: 26rpx;
  font-weight: 800;
}

.cart-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  margin-top: 34rpx;
}

.cart-card {
  display: flex;
  align-items: center;
  gap: 22rpx;
  padding: 22rpx;
  background: #fbf3e4;
  border-radius: 32rpx;
}

.check {
  width: 42rpx;
  height: 42rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  background: #e9e2d3;
  color: #fff;
  font-size: 24rpx;
  font-weight: 900;
  line-height: 1;
}

.check.active {
  background: #9e2016;
}

.check.small {
  display: flex;
  align-items: center;
  justify-content: center;
}

.cart-image {
  width: 150rpx;
  height: 150rpx;
  border-radius: 24rpx;
  background: #efe7d9;
}

.cart-info {
  flex: 1;
  min-width: 0;
}

.cart-name,
.cart-spec {
  display: block;
}

.cart-name {
  font-size: 30rpx;
  font-weight: 900;
}

.cart-spec {
  margin-top: 10rpx;
  color: #59413d;
  font-size: 23rpx;
}

.cart-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 22rpx;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 8rpx;
  background: #efe7d9;
  border-radius: 999rpx;
}

.stepper button {
  width: 46rpx;
  height: 46rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  background: #fff8ef;
  font-size: 30rpx;
  color: #1e1b13;
  line-height: 1;
}

.stepper text {
  min-width: 36rpx;
  text-align: center;
  font-weight: 800;
}

.settle-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 28rpx calc(28rpx + env(safe-area-inset-bottom));
  background: rgba(251, 243, 228, 0.92);
  backdrop-filter: blur(20px);
  border-radius: 42rpx 42rpx 0 0;
  box-shadow: 0 -8rpx 44rpx rgba(30, 27, 19, 0.06);
}

.select-all,
.settle-right {
  display: flex;
  align-items: center;
}

.select-all {
  gap: 12rpx;
  color: #59413d;
  font-size: 26rpx;
  font-weight: 800;
}

.settle-right {
  gap: 20rpx;
}

.total {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.settle-btn {
  width: 178rpx;
  height: 78rpx;
  font-size: 28rpx;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 160rpx;
}

.empty-icon {
  width: 150rpx;
  height: 150rpx;
  border-radius: 999rpx;
  line-height: 150rpx;
  text-align: center;
  color: #9e2016;
  background: #fbf3e4;
  font-size: 54rpx;
  font-weight: 900;
}

.empty-title {
  margin: 30rpx 0;
  color: #59413d;
}

.empty-btn {
  width: 220rpx;
  height: 82rpx;
}
</style>
