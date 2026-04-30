<template>
  <view class="checkout safe-page">
    <view class="custom-nav">
      <view class="nav-left">
        <text class="nav-icon" @tap="back">‹</text>
        <text class="nav-title">确认订单</text>
      </view>
    </view>

    <view class="checkout-body">
      <view class="switch">
        <button :class="{ active: deliveryType === 'delivery' }" @tap="deliveryType = 'delivery'">送货上门</button>
        <button :class="{ active: deliveryType === 'pickup' }" @tap="deliveryType = 'pickup'">到店自取</button>
      </view>

      <view v-if="deliveryType === 'delivery'" class="surface-card form-card">
        <view class="address-head">
          <view>
            <text class="card-title">收货信息</text>
            <text class="address-tip">可选择地区，也可用当前位置自动填写</text>
          </view>
          <button class="location-btn" :loading="locating" @tap="chooseLocation">
            {{ address.location.latitude ? '重新定位' : '使用当前位置' }}
          </button>
        </view>
        <input v-model="address.name" placeholder="收货人姓名" />
        <input v-model="address.phone" type="number" placeholder="手机号码" />
        <picker mode="region" :value="address.region" @change="onRegionChange">
          <view class="region-input" :class="{ empty: !address.regionText }">
            <text>{{ address.regionText || '请选择省 / 市 / 区' }}</text>
            <text class="region-arrow">›</text>
          </view>
        </picker>
        <textarea v-model="address.detail" placeholder="街道、小区、门牌号" auto-height />
        <view v-if="address.location.latitude" class="location-note">
          <text>已保存定位，商家可参考位置联系配送。</text>
        </view>
      </view>

      <view class="surface-card order-card">
        <text class="card-title">订单详情</text>
        <view v-for="item in items" :key="item.product_id" class="order-item">
          <image :src="item.image" mode="aspectFill" />
          <view class="order-info">
            <text class="order-name">{{ item.name }}</text>
            <text class="muted">数量 × {{ item.quantity }}</text>
          </view>
          <text class="price">¥{{ money(item.price * item.quantity) }}</text>
        </view>
      </view>

      <view class="surface-card remark-card">
        <text class="card-title">订单备注</text>
        <input v-model="remark" placeholder="请输入您的特殊要求..." />
      </view>

      <view class="surface-card total-card">
        <view><text class="muted">商品总额</text><text>¥{{ money(total) }}</text></view>
        <view><text class="muted">运费</text><text class="price">免运费</text></view>
        <view class="pay-line"><text>实付金额</text><text class="price big">¥{{ money(total) }}</text></view>
      </view>
    </view>

    <view class="submit-bar">
      <view>
        <text class="muted">应付合计</text>
        <text class="submit-price">¥{{ money(total) }}</text>
      </view>
      <button class="primary-btn submit-btn" :loading="submitting" @tap="submit">提交订单</button>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { clearCart, cartTotal } from '../../common/cart.js'
import { createOrder, saveMockOrder } from '../../common/api.js'

const items = ref([])
const deliveryType = ref('delivery')
const address = reactive({
  name: '',
  phone: '',
  region: [],
  regionText: '',
  detail: '',
  location: {
    latitude: null,
    longitude: null,
    name: '',
    address: ''
  }
})
const remark = ref('')
const submitting = ref(false)
const locating = ref(false)

const total = computed(() => cartTotal(items.value))

onLoad(() => {
  items.value = uni.getStorageSync('mxg_checkout_items') || []
})

async function submit() {
  if (!items.value.length) {
    uni.showToast({ title: '没有可提交的商品', icon: 'none' })
    return
  }
  if (deliveryType.value === 'delivery') {
    if (!address.name || !address.phone || !address.regionText || !address.detail) {
      uni.showToast({ title: '请填写完整收货信息', icon: 'none' })
      return
    }
  }
  submitting.value = true
  const payload = {
    items: items.value,
    delivery_type: deliveryType.value,
    address: deliveryType.value === 'delivery' ? {
      name: address.name,
      phone: address.phone,
      region: address.region,
      region_text: address.regionText,
      detail: address.detail,
      full_address: fullAddress(),
      location: { ...address.location }
    } : {},
    remark: remark.value
  }
  try {
    const res = await createOrder(payload)
    const order = res.data
    finish(order)
  } catch (error) {
    const now = Date.now()
    const order = {
      _id: `local_${now}`,
      order_no: `MXG${now}`,
      items: items.value,
      total_price: total.value,
      delivery_type: deliveryType.value,
      address: payload.address,
      remark: remark.value,
      status: 'pending',
      create_time: now
    }
    saveMockOrder(order)
    finish(order)
  } finally {
    submitting.value = false
  }
}

function finish(order) {
  clearCart()
  uni.removeStorageSync('mxg_checkout_items')
  uni.redirectTo({
    url: `/pages/success/success?order_no=${order.order_no}&total=${order.total_price || total.value}&time=${order.create_time || Date.now()}`
  })
}

function onRegionChange(event) {
  const value = event.detail.value || []
  address.region = value
  address.regionText = value.join(' ')
}

function chooseLocation() {
  if (locating.value) return Promise.resolve(false)
  locating.value = true
  return new Promise((resolve) => {
    uni.chooseLocation({
      success(res) {
        address.location.latitude = res.latitude
        address.location.longitude = res.longitude
        address.location.name = res.name || ''
        address.location.address = res.address || ''
        applyLocationAddress(res)
        uni.showToast({ title: '已填入地址', icon: 'success' })
        resolve(true)
      },
      fail() {
        uni.showModal({
          title: '定位失败',
          content: '未获取当前位置也可以手动填写地址后下单。',
          showCancel: false
        })
        resolve(false)
      },
      complete() {
        locating.value = false
      }
    })
  })
}

function applyLocationAddress(res) {
  const text = `${res.address || ''}${res.name ? res.name : ''}`
  const parsed = parseRegion(text)
  if (parsed.region.length === 3) {
    address.region = parsed.region
    address.regionText = parsed.region.join(' ')
  }
  address.detail = parsed.detail || res.name || res.address || address.detail
}

function parseRegion(text) {
  const source = String(text || '')
  const directCity = source.match(/^(北京市|天津市|上海市|重庆市)(.+?[区县])?(.*)$/)
  if (directCity) {
    return {
      region: [directCity[1], directCity[1], directCity[2] || ''],
      detail: (directCity[3] || '').trim()
    }
  }
  const normal = source.match(/^(.+?(?:省|自治区))(.+?市)(.+?[区县市])?(.*)$/)
  if (normal) {
    return {
      region: [normal[1], normal[2], normal[3] || ''],
      detail: (normal[4] || '').trim()
    }
  }
  return { region: [], detail: source }
}

function fullAddress() {
  return [address.regionText, address.detail].filter(Boolean).join(' ')
}

function back() {
  uni.navigateBack({ fail: () => uni.navigateTo({ url: '/pages/cart/cart' }) })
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

.checkout-body {
  min-height: calc(100vh - 250rpx);
  width: 100%;
  max-width: 100vw;
  padding: 26rpx 48rpx calc(210rpx + env(safe-area-inset-bottom)) 24rpx;
  overflow-x: hidden;
}

.switch {
  display: flex;
  gap: 14rpx;
  padding: 10rpx;
  margin-bottom: 32rpx;
  background: #efe7d9;
  border-radius: 999rpx;
}

.switch button {
  flex: 1;
  height: 78rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  color: #59413d;
  font-size: 28rpx;
  font-weight: 900;
  line-height: 1;
}

.switch button.active {
  color: #fff;
  background: linear-gradient(135deg, #9e2016, #c0392b);
}

.form-card,
.order-card,
.remark-card,
.total-card {
  padding: 28rpx;
  margin-bottom: 32rpx;
}

.card-title {
  display: block;
  margin-bottom: 22rpx;
  font-size: 32rpx;
  font-weight: 900;
}

input,
textarea {
  width: 100%;
  min-height: 82rpx;
  margin-top: 18rpx;
  padding: 0 26rpx;
  color: #1e1b13;
  background: #efe7d9;
  border-radius: 24rpx;
  font-size: 28rpx;
}

textarea {
  min-height: 120rpx;
  padding-top: 22rpx;
}

.address-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.address-head .card-title {
  margin-bottom: 10rpx;
}

.address-tip {
  display: block;
  color: #59413d;
  font-size: 24rpx;
  line-height: 1.4;
}

.region-input {
  width: 100%;
  min-height: 82rpx;
  margin-top: 18rpx;
  padding: 0 26rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #1e1b13;
  background: #efe7d9;
  border-radius: 24rpx;
  font-size: 28rpx;
  font-weight: 800;
}

.region-input.empty {
  color: #8d7770;
  font-weight: 500;
}

.region-arrow {
  color: #9e2016;
  font-size: 42rpx;
  font-weight: 900;
}

.location-note {
  margin-top: 18rpx;
  padding: 18rpx 22rpx;
  color: #2f6b3f;
  background: #e7f4e5;
  border-radius: 22rpx;
  font-size: 24rpx;
  line-height: 1.45;
}

.location-btn {
  width: 210rpx;
  height: 72rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: #9e2016;
  border-radius: 999rpx;
  font-size: 25rpx;
  font-weight: 900;
  line-height: 1;
}

.address-head > view {
  flex: 1;
  min-width: 0;
}

.order-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-top: 20rpx;
  padding-right: 10rpx;
}

.order-item image {
  width: 96rpx;
  height: 96rpx;
  border-radius: 18rpx;
}

.order-info {
  flex: 1;
  min-width: 0;
}

.order-name,
.muted {
  display: block;
}

.order-name {
  font-size: 28rpx;
  font-weight: 800;
}

.total-card view {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
  padding: 12rpx 0;
  font-size: 27rpx;
}

.total-card view > text:last-child,
.order-item > .price {
  flex-shrink: 0;
  margin-right: 8rpx;
}

.pay-line {
  margin-top: 10rpx;
  padding-top: 24rpx !important;
  background: #fff8ef;
  border-radius: 22rpx;
  padding-left: 22rpx !important;
  padding-right: 22rpx !important;
  font-weight: 900;
}

.big {
  font-size: 42rpx;
}

.submit-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 48rpx calc(30rpx + env(safe-area-inset-bottom)) 30rpx;
  background: rgba(251, 243, 228, 0.94);
  backdrop-filter: blur(22px);
  border-radius: 44rpx 44rpx 0 0;
}

.submit-price {
  display: block;
  color: #9e2016;
  font-size: 42rpx;
  font-weight: 900;
}

.submit-btn {
  width: 230rpx;
  height: 82rpx;
  font-size: 28rpx;
}
</style>
