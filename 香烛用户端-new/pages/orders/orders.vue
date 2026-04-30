<template>
  <view class="safe-page">
    <view class="custom-nav">
      <view class="nav-left">
        <text class="nav-icon" @tap="back">‹</text>
        <text class="nav-title">我的订单</text>
      </view>
    </view>

    <scroll-view scroll-x class="tabs" show-scrollbar="false">
      <view class="tab-row">
        <view v-for="tab in tabs" :key="tab.value" class="tab" :class="{ active: active === tab.value }" @tap="active = tab.value">
          {{ tab.label }}
        </view>
      </view>
    </scroll-view>

    <view class="orders-body">
      <view v-if="filteredOrders.length === 0" class="empty">
        <text>暂无订单</text>
      </view>

      <view v-for="order in filteredOrders" :key="order._id" class="order-card">
        <view class="order-top">
          <view class="order-title">
            <text class="order-icon">单</text>
            <text>{{ orderTitle(order) }}</text>
          </view>
          <text class="status">{{ statusText(order.status) }}</text>
        </view>
        <view v-for="item in order.items" :key="item.product_id" class="order-product">
          <image :src="item.image" mode="aspectFill" />
          <view>
            <text class="product-name">{{ item.name }}</text>
            <text class="muted">数量 × {{ item.quantity }}</text>
          </view>
        </view>
        <view class="order-bottom">
          <text class="muted">共 {{ count(order) }} 件</text>
          <text class="price">¥{{ money(order.total_price) }}</text>
          <button v-if="order.status === 'pending'" class="ghost-btn" @tap="cancel(order)">取消订单</button>
          <button v-else-if="order.status === 'completed'" class="ghost-btn" @tap="buyAgain(order)">再次购买</button>
          <button v-else-if="['accepted', 'delivering', 'delivered'].includes(order.status)" class="ghost-btn" @tap="callShop">联系商家</button>
        </view>
      </view>
    </view>

    <view class="bottom-nav">
      <view class="bottom-item" @tap="goHome"><text class="bottom-symbol">⌂</text>首页</view>
      <view class="bottom-item" @tap="goProducts"><text class="bottom-symbol">香</text>商品</view>
      <view class="bottom-item active"><text class="bottom-symbol">单</text>我的订单</view>
      <view class="bottom-item" @tap="goProfile"><text class="bottom-symbol">我</text>我的</view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { cancelOrder, fetchMyOrders, fetchShopConfig } from '../../common/api.js'
import { addToCart } from '../../common/cart.js'
import { fallbackShop } from '../../common/config.js'

const tabs = [
  { label: '待接单', value: 'pending' },
  { label: '已接单', value: 'accepted' },
  { label: '配送中', value: 'delivering' },
  { label: '已送达', value: 'delivered' },
  { label: '已完成', value: 'completed' }
]
const active = ref('pending')
const orders = ref([])
const shop = ref(fallbackShop)

const filteredOrders = computed(() => orders.value.filter((order) => order.status === active.value))

onShow(async () => {
  orders.value = await fetchMyOrders()
  shop.value = await fetchShopConfig()
})

async function cancel(order) {
  await cancelOrder(order._id)
  orders.value = await fetchMyOrders()
}

function buyAgain(order) {
  order.items.forEach((item) => addToCart({ _id: item.product_id, ...item }, item.quantity))
  uni.navigateTo({ url: '/pages/cart/cart' })
}

function callShop() {
  uni.makePhoneCall({ phoneNumber: shop.value.contact_phone })
}

function orderTitle(order) {
  const source = String(order.order_no || order._id || '')
  const suffix = source ? source.slice(-6) : ''
  return suffix ? `订单 #${suffix}` : '订单'
}

function count(order) {
  return (order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0)
}

function statusText(status) {
  return {
    pending: '待接单',
    accepted: '已接单',
    delivering: '配送中',
    delivered: '已送达',
    completed: '已完成',
    cancelled: '已取消'
  }[status] || status
}

function goHome() {
  uni.reLaunch({ url: '/pages/index/index' })
}

function goProducts() {
  uni.navigateTo({ url: '/pages/products/products' })
}

function goProfile() {
  uni.navigateTo({ url: '/pages/profile/profile' })
}

function back() {
  uni.navigateBack({ fail: goHome })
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

.tabs {
  white-space: nowrap;
  padding: 18rpx 0 8rpx;
}

.tab-row {
  display: flex;
  gap: 18rpx;
  padding: 0 28rpx;
}

.tab {
  display: inline-flex;
  padding: 20rpx 30rpx;
  border-radius: 999rpx;
  color: #59413d;
  background: #efe7d9;
  font-weight: 900;
}

.tab.active {
  color: #fff;
  background: #9e2016;
}

.orders-body {
  width: 100%;
  max-width: 100vw;
  min-height: calc(100vh - 260rpx);
  padding: 24rpx 30rpx calc(190rpx + env(safe-area-inset-bottom)) 24rpx;
  overflow-x: hidden;
}

.order-card {
  padding: 30rpx 34rpx 30rpx 30rpx;
  margin-bottom: 28rpx;
  background: #fbf3e4;
  border-radius: 34rpx;
}

.order-top,
.order-title,
.order-bottom {
  display: flex;
  align-items: center;
}

.order-top {
  justify-content: space-between;
  gap: 20rpx;
}

.order-title {
  gap: 16rpx;
  font-size: 32rpx;
  font-weight: 900;
}

.order-icon {
  width: 52rpx;
  height: 52rpx;
  border-radius: 999rpx;
  line-height: 52rpx;
  text-align: center;
  color: #fff;
  background: #9e2016;
  font-size: 24rpx;
}

.status {
  padding: 12rpx 22rpx;
  border-radius: 999rpx;
  color: #79342b;
  background: #ffa092;
  font-size: 23rpx;
  font-weight: 900;
}

.order-product {
  display: flex;
  gap: 18rpx;
  margin-top: 24rpx;
}

.order-product image {
  width: 98rpx;
  height: 98rpx;
  border-radius: 18rpx;
}

.product-name {
  display: block;
  font-size: 27rpx;
  font-weight: 800;
}

.order-bottom {
  justify-content: flex-end;
  gap: 22rpx;
  margin-top: 28rpx;
  padding-right: 6rpx;
  flex-wrap: wrap;
}

.ghost-btn {
  padding: 0 26rpx;
  height: 60rpx;
  color: #9e2016;
  background: #efe7d9;
  border-radius: 999rpx;
  font-size: 24rpx;
  font-weight: 900;
}

.empty {
  padding-top: 200rpx;
  text-align: center;
  color: #59413d;
}
</style>
