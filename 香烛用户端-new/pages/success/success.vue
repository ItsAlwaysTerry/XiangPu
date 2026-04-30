<template>
  <view class="success safe-page">
    <view class="success-core">
      <view class="checkmark">✓</view>
      <text class="title">下单成功</text>
      <text class="subtitle">SUCCESSFUL ORDER</text>
    </view>

    <view class="info-card">
      <view><text class="muted">订单编号</text><text>{{ orderNo }}</text></view>
      <view><text class="muted">下单时间</text><text>{{ timeText }}</text></view>
      <view><text class="muted">商品缩略</text><text>香烛祭祀用品</text></view>
      <view><text class="muted">实付款</text><text class="price">¥{{ money(total) }}</text></view>
    </view>

    <view class="tip-card">
      <text class="tip-kicker">请留意电话</text>
      <text class="tip-title">商家会电话联系您确认订单</text>
      <text class="tip-pay">付款方式：货到付款</text>
      <view class="phone-card">
        <text class="phone-label">商家电话</text>
        <text class="phone-number">{{ shop.contact_phone }}</text>
      </view>
      <view class="phone-actions">
        <button class="call-btn" @tap="callShop">拨打商家电话</button>
        <button class="copy-btn" @tap="copyPhone">复制号码</button>
      </view>
    </view>

    <button class="primary-btn main-btn" @tap="goHome">返回首页</button>
    <button class="secondary-btn" @tap="goOrders">查看订单详情</button>
    <text class="brand">一刻钟的宁静 · 墨香阁</text>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchShopConfig } from '../../common/api.js'
import { fallbackShop } from '../../common/config.js'

const orderNo = ref('')
const total = ref(0)
const time = ref(Date.now())
const shop = ref(fallbackShop)

const timeText = computed(() => {
  const date = new Date(Number(time.value))
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
})

onLoad(async (query) => {
  orderNo.value = query.order_no || ''
  total.value = Number(query.total || 0)
  time.value = Number(query.time || Date.now())
  shop.value = await fetchShopConfig()
})

function goHome() {
  uni.reLaunch({ url: '/pages/index/index' })
}

function goOrders() {
  uni.redirectTo({ url: '/pages/orders/orders' })
}

function callShop() {
  if (!shop.value.contact_phone) {
    uni.showToast({ title: '暂无联系电话', icon: 'none' })
    return
  }
  uni.makePhoneCall({ phoneNumber: shop.value.contact_phone })
}

function copyPhone() {
  if (!shop.value.contact_phone) {
    uni.showToast({ title: '暂无联系电话', icon: 'none' })
    return
  }
  uni.setClipboardData({
    data: shop.value.contact_phone,
    success() {
      uni.showToast({ title: '号码已复制', icon: 'success' })
    }
  })
}

function money(value) {
  const amount = Number(value || 0)
  return amount.toFixed(2).replace(/\.?0+$/, '')
}
</script>

<style scoped lang="scss">
.success {
  padding: calc(100rpx + var(--status-bar-height)) 40rpx 60rpx;
  text-align: center;
}

.success-core {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.checkmark {
  width: 172rpx;
  height: 172rpx;
  border-radius: 999rpx;
  line-height: 172rpx;
  color: #fff;
  background: linear-gradient(135deg, #9e2016, #c0392b);
  font-size: 88rpx;
  font-weight: 900;
  box-shadow: 0 24rpx 60rpx rgba(158, 32, 22, 0.15);
}

.title {
  margin-top: 34rpx;
  color: #1e1b13;
  font-size: 48rpx;
  font-weight: 900;
}

.subtitle {
  margin-top: 10rpx;
  color: #9e2016;
  font-size: 22rpx;
  letter-spacing: 6rpx;
  font-weight: 800;
}

.info-card,
.tip-card {
  margin-top: 44rpx;
  padding: 32rpx;
  border-radius: 34rpx;
  text-align: left;
  background: #fbf3e4;
}

.info-card view {
  display: flex;
  justify-content: space-between;
  padding: 13rpx 0;
  color: #1e1b13;
  font-size: 27rpx;
  font-weight: 800;
}

.tip-card {
  background: #fff1ed;
  border: 4rpx solid rgba(158, 32, 22, 0.16);
}

.tip-kicker,
.tip-title,
.tip-pay,
.phone-label,
.phone-number {
  display: block;
}

.tip-kicker {
  color: #9e2016;
  font-size: 28rpx;
  font-weight: 900;
}

.tip-title {
  margin-top: 10rpx;
  color: #79342b;
  font-size: 42rpx;
  line-height: 1.35;
  font-weight: 900;
}

.tip-pay {
  margin-top: 18rpx;
  padding: 18rpx 22rpx;
  color: #fff;
  background: #9e2016;
  border-radius: 22rpx;
  font-size: 32rpx;
  font-weight: 900;
  text-align: center;
}

.phone-card {
  margin-top: 24rpx;
  padding: 22rpx;
  background: #fbf3e4;
  border-radius: 24rpx;
}

.phone-label {
  color: #59413d;
  font-size: 24rpx;
  font-weight: 800;
}

.phone-number {
  margin-top: 8rpx;
  color: #1e1b13;
  font-size: 40rpx;
  font-weight: 900;
}

.phone-actions {
  display: flex;
  gap: 18rpx;
  margin-top: 22rpx;
}

.call-btn,
.copy-btn {
  flex: 1;
  height: 82rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  font-size: 28rpx;
  font-weight: 900;
  line-height: 1;
}

.call-btn {
  color: #fff;
  background: #9e2016;
}

.copy-btn {
  color: #9e2016;
  background: #fbf3e4;
}

.main-btn,
.secondary-btn {
  width: 100%;
  height: 88rpx;
  margin-top: 36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  line-height: 1;
}

.secondary-btn {
  color: #9e2016;
  background: #efe7d9;
  border-radius: 999rpx;
  font-weight: 900;
}

.brand {
  display: block;
  margin-top: 72rpx;
  color: #59413d;
  font-size: 24rpx;
}
</style>
