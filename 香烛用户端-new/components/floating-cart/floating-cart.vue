<template>
  <view>
    <view v-if="count > 0" class="floating-cart" @tap="openPanel">
      <view class="cart-left">
        <view class="cart-icon">
          <text>篮</text>
          <text class="cart-badge">{{ count }}</text>
        </view>
        <view class="cart-total">
          <text class="cart-price">¥{{ money(total) }}</text>
        </view>
      </view>
      <button class="cart-checkout" @tap.stop="checkout">去结算</button>
    </view>

    <view v-if="panelOpen" class="cart-mask" @tap="closePanel">
      <view class="cart-panel" @tap.stop>
        <view class="panel-head">
          <text class="panel-title">已选商品</text>
          <button class="clear-btn" @tap="clearAll">清空</button>
        </view>

        <scroll-view scroll-y class="panel-list">
          <view v-for="item in items" :key="item.product_id" class="cart-item">
            <image :src="item.image" mode="aspectFill" />
            <view class="item-info">
              <text class="item-name">{{ item.name }}</text>
              <text class="item-price">¥{{ money(item.price) }}</text>
            </view>
            <view class="stepper">
              <button @tap="changeQuantity(item, -1)">-</button>
              <text>{{ item.quantity }}</text>
              <button @tap="changeQuantity(item, 1)">+</button>
            </view>
          </view>
        </scroll-view>

        <view class="panel-foot">
          <view>
            <text class="cart-label dark">合计</text>
            <text class="panel-total">¥{{ money(total) }}</text>
          </view>
          <button class="primary-btn panel-checkout" @tap="checkout">去结算</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { cartCount, cartTotal, clearCart, getCart, updateQuantity } from '../../common/cart.js'

const items = ref([])
const panelOpen = ref(false)

const count = computed(() => cartCount(items.value))
const total = computed(() => cartTotal(items.value))

onMounted(() => {
  refresh()
  uni.$on('cart-updated', refresh)
})

onBeforeUnmount(() => {
  uni.$off('cart-updated', refresh)
})

function refresh() {
  items.value = getCart()
  if (!items.value.length) panelOpen.value = false
}

function openPanel() {
  refresh()
  if (items.value.length) panelOpen.value = true
}

function closePanel() {
  panelOpen.value = false
}

function changeQuantity(item, delta) {
  updateQuantity(item.product_id, Number(item.quantity || 0) + delta)
  refresh()
  uni.$emit('cart-updated')
}

function clearAll() {
  clearCart()
  refresh()
  uni.$emit('cart-updated')
}

function checkout() {
  refresh()
  if (!items.value.length) {
    uni.showToast({ title: '购物车为空', icon: 'none' })
    return
  }
  uni.setStorageSync('mxg_checkout_items', items.value)
  panelOpen.value = false
  uni.navigateTo({ url: '/pages/checkout/checkout' })
}

function money(value) {
  return Number(value || 0).toFixed(1)
}
</script>

<style scoped lang="scss">
.floating-cart {
  position: fixed;
  left: 50%;
  bottom: calc(122rpx + env(safe-area-inset-bottom));
  z-index: 40;
  width: calc(100% - 56rpx);
  max-width: 694rpx;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 24rpx;
  background: rgba(30, 27, 19, 0.94);
  border-radius: 999rpx;
  box-shadow: 0 28rpx 70rpx rgba(30, 27, 19, 0.14);
}

.cart-left {
  display: flex;
  align-items: center;
  gap: 24rpx;
  min-width: 0;
}

.cart-icon {
  position: relative;
  color: #fff;
  font-size: 34rpx;
  font-weight: 900;
}

.cart-badge {
  position: absolute;
  right: -18rpx;
  top: -14rpx;
  min-width: 34rpx;
  height: 34rpx;
  padding: 0 8rpx;
  border-radius: 999rpx;
  text-align: center;
  line-height: 34rpx;
  font-size: 20rpx;
  background: #9e2016;
  color: #fff;
}

.cart-price {
  display: block;
}

.cart-total {
  min-width: 0;
}

.cart-label {
  color: rgba(255, 255, 255, 0.56);
  font-size: 20rpx;
}

.cart-label.dark {
  color: #59413d;
}

.cart-price {
  color: #fff;
  font-size: 44rpx;
  font-weight: 900;
  line-height: 1;
}

.cart-checkout {
  height: 64rpx;
  padding: 0 38rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: #9e2016;
  border-radius: 999rpx;
  font-size: 26rpx;
  font-weight: 800;
  line-height: 1;
}

.cart-mask {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: flex-end;
  background: rgba(30, 27, 19, 0.28);
}

.cart-panel {
  width: 100%;
  max-height: 74vh;
  padding: 32rpx 28rpx calc(30rpx + env(safe-area-inset-bottom));
  background: #fff8ef;
  border-radius: 42rpx 42rpx 0 0;
}

.panel-head,
.panel-foot,
.cart-item,
.stepper {
  display: flex;
  align-items: center;
}

.panel-head,
.panel-foot {
  justify-content: space-between;
}

.panel-title {
  font-size: 38rpx;
  font-weight: 900;
}

.clear-btn {
  height: 56rpx;
  padding: 0 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9e2016;
  background: #efe7d9;
  border-radius: 999rpx;
  font-size: 24rpx;
  line-height: 1;
}

.panel-list {
  max-height: 46vh;
  margin-top: 24rpx;
}

.cart-item {
  gap: 20rpx;
  padding: 22rpx 0;
}

.cart-item image {
  width: 96rpx;
  height: 96rpx;
  border-radius: 18rpx;
  background: #efe7d9;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name,
.item-price {
  display: block;
}

.item-name {
  color: #1e1b13;
  font-size: 28rpx;
  font-weight: 900;
}

.item-price {
  margin-top: 8rpx;
  color: #9e2016;
  font-size: 26rpx;
  font-weight: 900;
}

.stepper {
  gap: 16rpx;
}

.stepper button {
  width: 54rpx;
  height: 54rpx;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1e1b13;
  background: #e9e2d3;
  border-radius: 999rpx;
  font-size: 32rpx;
  font-weight: 900;
  line-height: 1;
}

.stepper text {
  min-width: 32rpx;
  text-align: center;
  font-weight: 900;
}

.panel-foot {
  padding-top: 24rpx;
}

.panel-total {
  display: block;
  color: #9e2016;
  font-size: 42rpx;
  font-weight: 900;
}

.panel-checkout {
  width: 240rpx;
  height: 82rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
</style>
