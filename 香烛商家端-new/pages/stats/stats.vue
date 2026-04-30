<template>
  <view class="page">
    <view class="merchant-nav">
      <text class="merchant-title serif">流水统计</text>
    </view>

    <view class="body">
      <view class="period">
        <button :class="{ active: period === 'today' }" @tap="showToday">今日</button>
        <button :class="{ active: period === 'month' || period === 'date' }" @tap="toggleMonth">本月</button>
      </view>

      <view class="numbers">
        <view class="number-card">
          <text class="label">订单数</text>
          <text class="num serif">{{ scopedOrders.length }}</text>
        </view>
        <view class="number-card">
          <text class="label">营业额</text>
          <text class="num serif primary">¥{{ money(revenue) }}</text>
        </view>
      </view>

      <view v-if="calendarOpen" class="calendar surface">
        <view class="calendar-head">
          <text class="list-title serif">{{ monthTitle }}</text>
          <text class="muted">点日期查看当天流水</text>
        </view>
        <view class="week-row">
          <text v-for="week in weeks" :key="week">{{ week }}</text>
        </view>
        <view class="day-grid">
          <view v-for="blank in firstDayOffset" :key="`b${blank}`" class="day-cell blank"></view>
          <view
            v-for="day in monthDays"
            :key="day.key"
            class="day-cell"
            :class="{ active: selectedDate === day.key, has: day.count > 0 }"
            @tap="selectDay(day.key)"
          >
            <text class="day-num">{{ day.day }}</text>
            <text v-if="day.count > 0" class="day-amount">¥{{ money(day.amount) }}</text>
          </view>
        </view>
      </view>

      <view class="list surface">
        <text class="list-title serif">{{ listTitle }}</text>
        <view v-for="order in scopedOrders" :key="order._id" class="row">
          <text>¥{{ money(order.total_price) }}</text>
          <text class="muted">{{ timeText(order.create_time) }}</text>
        </view>
        <view v-if="scopedOrders.length === 0" class="empty">暂无流水</view>
      </view>
    </view>

    <view class="merchant-bottom">
      <view class="merchant-bottom-item" @tap="goOrders"><text class="bottom-symbol">单</text>订单管理</view>
      <view class="merchant-bottom-item" @tap="goProducts"><text class="bottom-symbol">品</text>商品管理</view>
      <view class="merchant-bottom-item active"><text class="bottom-symbol">数</text>流水统计</view>
      <view class="merchant-bottom-item" @tap="goSettings"><text class="bottom-symbol">设</text>店铺设置</view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { fetchOrders } from '../../common/api.js'
import { requireMerchantLogin } from '../../common/auth.js'

const period = ref('today')
const orders = ref([])
const calendarOpen = ref(false)
const selectedDate = ref(dateKey(new Date()))
const weeks = ['日', '一', '二', '三', '四', '五', '六']

const scopedOrders = computed(() => {
  const now = new Date()
  return orders.value.filter((order) => {
    const date = new Date(order.create_time || 0)
    if (period.value === 'today') return date.toDateString() === now.toDateString()
    if (period.value === 'date') return dateKey(date) === selectedDate.value
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
  })
})

const revenue = computed(() => scopedOrders.value.reduce((sum, order) => sum + Number(order.total_price || 0), 0))
const listTitle = computed(() => period.value === 'date' ? `${selectedDate.value} 流水` : '订单流水')
const monthTitle = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}年${now.getMonth() + 1}月流水日历`
})
const firstDayOffset = computed(() => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), 1).getDay()
})
const monthDays = computed(() => {
  const now = new Date()
  const count = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), index + 1)
    const key = dateKey(date)
    const dayOrders = orders.value.filter((order) => dateKey(new Date(order.create_time || 0)) === key)
    return {
      key,
      day: index + 1,
      count: dayOrders.length,
      amount: dayOrders.reduce((sum, order) => sum + Number(order.total_price || 0), 0)
    }
  })
})

onShow(async () => {
  if (!requireMerchantLogin()) return
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime()
  orders.value = await fetchOrders({ status: 'completed', startTime: start, endTime: end, pageSize: 100 })
})

function timeText(value) {
  const date = new Date(value || 0)
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function dateKey(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function toggleMonth() {
  if (calendarOpen.value && period.value === 'month') {
    calendarOpen.value = false
    return
  }
  period.value = 'month'
  calendarOpen.value = true
}

function selectDay(key) {
  selectedDate.value = key
  period.value = 'date'
  calendarOpen.value = true
}

function showToday() {
  period.value = 'today'
  selectedDate.value = dateKey(new Date())
  calendarOpen.value = false
}

function money(value) {
  return Number(value || 0).toFixed(2)
}

function goOrders() {
  uni.navigateTo({ url: '/pages/orders/orders' })
}

function goProducts() {
  uni.navigateTo({ url: '/pages/products/products' })
}

function goSettings() {
  uni.navigateTo({ url: '/pages/settings/settings' })
}
</script>

<style scoped lang="scss">
.body {
  width: 100%;
  max-width: 100vw;
  min-height: calc(100vh - 180rpx);
  box-sizing: border-box;
  padding: 30rpx 30rpx 190rpx 28rpx;
  overflow-x: hidden;
}

.period {
  display: flex;
  gap: 14rpx;
  padding: 10rpx;
  background: #e9e2d3;
  border-radius: 999rpx;
}

.period button {
  flex: 1;
  height: 76rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  color: #59413d;
  font-weight: 900;
  line-height: 1;
}

.period button.active {
  color: #fff;
  background: #9e2016;
}

.numbers {
  display: flex;
  gap: 24rpx;
  margin: 36rpx 0;
}

.number-card {
  flex: 1;
  padding: 42rpx 32rpx;
  background: #fbf3e4;
  border-radius: 34rpx;
}

.label,
.num {
  display: block;
}

.label {
  color: #59413d;
  font-size: 24rpx;
  font-weight: 900;
}

.num {
  margin-top: 18rpx;
  font-size: 54rpx;
  font-weight: 900;
}

.list {
  padding: 34rpx;
}

.calendar {
  padding: 30rpx;
  margin-bottom: 32rpx;
}

.calendar-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.week-row,
.day-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 10rpx;
}

.week-row {
  margin-bottom: 12rpx;
  color: #7b625c;
  text-align: center;
  font-size: 22rpx;
  font-weight: 900;
}

.day-cell {
  min-height: 86rpx;
  padding: 10rpx 4rpx;
  text-align: center;
  background: #efe7d9;
  border-radius: 18rpx;
}

.day-cell.blank {
  background: transparent;
}

.day-cell.has {
  background: #fff1ed;
}

.day-cell.active {
  color: #fff;
  background: #9e2016;
}

.day-num,
.day-amount {
  display: block;
}

.day-num {
  font-size: 26rpx;
  font-weight: 900;
}

.day-amount {
  margin-top: 6rpx;
  font-size: 18rpx;
  font-weight: 900;
}

.list-title {
  display: block;
  margin-bottom: 18rpx;
  font-size: 38rpx;
  font-weight: 900;
}

.row {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
  padding: 22rpx 0;
  font-size: 28rpx;
  font-weight: 900;
}

.row text:last-child,
.num {
  margin-right: 0;
}

.empty {
  padding: 60rpx 0;
  text-align: center;
  color: #59413d;
}
</style>
