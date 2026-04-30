<template>
  <view class="page">
    <view class="merchant-nav">
      <view class="nav-left">
        <view class="avatar serif">掌</view>
        <text class="merchant-title">{{ merchantTitle }}</text>
      </view>
    </view>

    <scroll-view scroll-x class="tabs" show-scrollbar="false">
      <view class="tab-row">
        <view v-for="tab in tabs" :key="tab.value" class="tab" :class="{ active: active === tab.value }" @tap="active = tab.value">
          {{ tab.label }}
        </view>
      </view>
    </scroll-view>

    <view class="body">
      <view class="summary">
        <view class="summary-card">
          <text class="summary-label">今日总订单</text>
          <text class="summary-number serif primary">{{ todayOrders }}</text>
        </view>
        <view class="summary-card alt">
          <text class="summary-label">待接单</text>
          <text class="summary-number serif">{{ pendingCount }}</text>
        </view>
      </view>

      <view v-for="order in filteredOrders" :key="order._id" class="order-card" :class="{ done: order.status === 'completed' }">
        <view class="chips">
          <text class="chip" :class="order.status">{{ statusText(order.status) }}</text>
          <text class="chip type">{{ order.delivery_type === 'pickup' ? '到店自提' : '送货上门' }}</text>
          <text class="order-no">订单号: {{ order.order_no }}</text>
        </view>
        <view class="customer">
          <text class="customer-name serif">{{ order.address && order.address.name ? order.address.name : '自取顾客' }}</text>
          <button class="call" @tap="call(order)">☎</button>
        </view>
        <text v-if="addressText(order)" class="address">📍 {{ addressText(order) }}</text>
        <text v-if="hasLocation(order)" class="location-tag">已提供定位，可电话确认配送</text>
        <view class="items">
          <text v-for="item in order.items" :key="item.product_id">{{ item.name }} × {{ item.quantity }}</text>
        </view>
        <view class="order-foot">
          <text class="amount serif">¥ {{ money(order.total_price) }}</text>
          <button v-if="order.status === 'pending'" class="accept" @tap="setStatus(order, 'accepted')">接单</button>
          <button v-else-if="order.status === 'accepted'" class="primary-action" @tap="setStatus(order, 'delivering')">开始配送</button>
          <button v-else-if="order.status === 'delivering'" class="primary-action" @tap="setStatus(order, 'delivered')">已送达</button>
          <button v-else-if="order.status === 'delivered'" class="primary-action" @tap="setStatus(order, 'completed')">已收款</button>
          <button v-else class="dark-action">已完成</button>
        </view>
      </view>

      <view v-if="filteredOrders.length === 0" class="empty">暂无订单</view>
    </view>

    <button class="fab" @tap="goProducts">+</button>

    <view class="merchant-bottom">
      <view class="merchant-bottom-item active"><text class="bottom-symbol">单</text>订单管理</view>
      <view class="merchant-bottom-item" @tap="goProducts"><text class="bottom-symbol">品</text>商品管理</view>
      <view class="merchant-bottom-item" @tap="goStats"><text class="bottom-symbol">数</text>流水统计</view>
      <view class="merchant-bottom-item" @tap="goSettings"><text class="bottom-symbol">设</text>店铺设置</view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { fetchOrders, fetchShopConfig, updateOrderStatus } from '../../common/api.js'
import { requireMerchantLogin } from '../../common/auth.js'

const tabs = [
  { label: '全部', value: '' },
  { label: '待接单', value: 'pending' },
  { label: '配送中', value: 'delivering' },
  { label: '已送达', value: 'delivered' },
  { label: '已完成', value: 'completed' }
]
const active = ref('')
const orders = ref([])
const shopName = ref('墨香阁')

const filteredOrders = computed(() => active.value ? orders.value.filter((order) => order.status === active.value) : orders.value)
const merchantTitle = computed(() => `${shopName.value || '墨香阁'}掌柜`)
const pendingCount = computed(() => orders.value.filter((order) => order.status === 'pending').length)
const todayOrders = computed(() => {
  const today = new Date().toDateString()
  return orders.value.filter((order) => new Date(order.create_time || 0).toDateString() === today).length
})

onShow(async () => {
  if (!requireMerchantLogin()) return
  const cachedShop = uni.getStorageSync('mxg_shop_config') || {}
  if (cachedShop.shop_name) shopName.value = cachedShop.shop_name
  const config = await fetchShopConfig()
  shopName.value = config.shop_name || shopName.value
  const previous = uni.getStorageSync('mxg_pending_order_ids') || []
  orders.value = await fetchOrders({ pageSize: 50 })
  const pendingIds = orders.value.filter((order) => order.status === 'pending').map((order) => order._id)
  const hasNew = pendingIds.some((id) => !previous.includes(id))
  if (hasNew && pendingIds.length) {
    const api = typeof wx !== 'undefined' && wx.vibrateShort ? wx : uni
    api.vibrateShort({ type: 'heavy' })
  }
  uni.setStorageSync('mxg_pending_order_ids', pendingIds)
})

async function setStatus(order, status) {
  await updateOrderStatus(order._id, status)
  orders.value = await fetchOrders({ pageSize: 50 })
}

function call(order) {
  const phone = order.address && order.address.phone ? order.address.phone : ''
  if (phone) uni.makePhoneCall({ phoneNumber: phone })
}

function addressText(order) {
  const data = order.address || {}
  return data.full_address || [data.region_text, data.detail].filter(Boolean).join(' ') || data.detail || ''
}

function hasLocation(order) {
  const location = order.address && order.address.location
  return Boolean(location && location.latitude && location.longitude)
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

function goProducts() {
  uni.navigateTo({ url: '/pages/products/products' })
}

function goSettings() {
  uni.navigateTo({ url: '/pages/settings/settings' })
}

function goStats() {
  uni.navigateTo({ url: '/pages/stats/stats' })
}

function money(value) {
  return Number(value || 0).toFixed(2)
}
</script>

<style scoped lang="scss">
.nav-left,
.chips,
.customer,
.order-foot {
  display: flex;
  align-items: center;
}

.nav-left {
  gap: 18rpx;
}

.avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 999rpx;
  color: #fff;
  background: #9e2016;
  line-height: 72rpx;
  text-align: center;
  font-weight: 900;
}

.tabs {
  white-space: nowrap;
  padding: 14rpx 0;
}

.tab-row {
  display: flex;
  gap: 42rpx;
  padding: 0 34rpx;
}

.tab {
  padding-bottom: 18rpx;
  color: rgba(30, 27, 19, 0.58);
  font-size: 28rpx;
  font-weight: 900;
}

.tab.active {
  color: #c0392b;
  box-shadow: inset 0 -5rpx #c0392b;
}

.body {
  width: 100%;
  max-width: 100vw;
  min-height: calc(100vh - 250rpx);
  padding: 30rpx 32rpx calc(210rpx + env(safe-area-inset-bottom));
  overflow-x: hidden;
}

.summary {
  display: flex;
  gap: 24rpx;
  margin-bottom: 48rpx;
}

.summary-card {
  flex: 1;
  padding: 42rpx;
  border-radius: 999rpx;
  background: #fbf3e4;
}

.summary-card.alt {
  background: #f5edde;
}

.summary-label,
.summary-number {
  display: block;
}

.summary-label {
  color: #59413d;
  font-size: 22rpx;
  letter-spacing: 3rpx;
  font-weight: 800;
}

.summary-number {
  margin-top: 10rpx;
  font-size: 74rpx;
  font-weight: 900;
}

.order-card {
  margin-bottom: 28rpx;
  padding: 36rpx;
  border-radius: 52rpx;
  background: #fff;
  box-shadow: 0 8rpx 70rpx rgba(30, 27, 19, 0.04);
}

.order-card.done {
  background: rgba(251, 243, 228, 0.55);
  opacity: 0.8;
}

.chips {
  flex-wrap: wrap;
  gap: 12rpx;
}

.chip {
  padding: 10rpx 22rpx;
  border-radius: 999rpx;
  color: #79342b;
  background: #ffa092;
  font-size: 23rpx;
  font-weight: 900;
}

.chip.delivering,
.chip.accepted,
.chip.delivered {
  color: #d3eeff;
  background: #007296;
}

.chip.completed {
  color: #59413d;
  background: #e9e2d3;
}

.chip.type {
  color: #59413d;
  background: rgba(233, 226, 211, 0.8);
}

.order-no {
  color: #59413d;
  font-size: 23rpx;
}

.customer {
  gap: 18rpx;
  margin-top: 28rpx;
}

.customer-name {
  font-size: 40rpx;
  font-weight: 900;
}

.call {
  width: 54rpx;
  height: 54rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  color: #9e2016;
  background: rgba(158, 32, 22, 0.08);
  line-height: 1;
}

.address {
  display: block;
  margin-top: 14rpx;
  color: #59413d;
  font-size: 26rpx;
  line-height: 1.6;
}

.location-tag {
  display: inline-block;
  margin-top: 12rpx;
  padding: 8rpx 18rpx;
  color: #2f6b3f;
  background: #e7f4e5;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 900;
}

.items {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-top: 20rpx;
  color: #59413d;
  font-size: 25rpx;
}

.order-foot {
  justify-content: space-between;
  margin-top: 28rpx;
}

.amount {
  font-size: 44rpx;
  font-weight: 900;
}

.accept,
.primary-action,
.dark-action {
  min-width: 176rpx;
  height: 78rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  border-radius: 999rpx;
  font-weight: 900;
  line-height: 1;
}

.accept {
  background: #2e7d32;
}

.primary-action {
  background: #9e2016;
}

.dark-action {
  background: #343026;
}

.fab {
  position: fixed;
  right: 42rpx;
  bottom: calc(150rpx + env(safe-area-inset-bottom));
  z-index: 35;
  width: 104rpx;
  height: 104rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: #9e2016;
  border-radius: 999rpx;
  font-size: 56rpx;
  line-height: 1;
  box-shadow: 0 24rpx 60rpx rgba(158, 32, 22, 0.18);
}

.empty {
  text-align: center;
  color: #59413d;
  padding-top: 140rpx;
}
</style>
