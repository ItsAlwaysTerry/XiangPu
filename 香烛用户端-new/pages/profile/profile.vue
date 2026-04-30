<template>
  <view class="safe-page profile">
    <view class="custom-nav">
      <text class="nav-title">我的</text>
    </view>

    <view class="hero surface-card">
      <image v-if="user.avatarUrl" class="avatar" :src="user.avatarUrl" mode="aspectFill" />
      <view v-else class="avatar placeholder">锁</view>
      <text class="name">{{ user.nickName || '登录后可查看订单和个人信息' }}</text>
      <button v-if="!loggedIn" class="primary-btn login-btn" @tap="login">微信一键登录</button>
    </view>

    <view class="entry-list">
      <view class="entry" @tap="goOrders">
        <text>我的订单</text>
        <text>›</text>
      </view>
      <view class="entry" @tap="callShop">
        <text>联系商家</text>
        <text>›</text>
      </view>
      <view v-if="loggedIn" class="entry" @tap="logout">
        <text>退出登录</text>
        <text>›</text>
      </view>
    </view>

    <view class="bottom-nav">
      <view class="bottom-item" @tap="goHome"><text class="bottom-symbol">⌂</text>首页</view>
      <view class="bottom-item" @tap="goProducts"><text class="bottom-symbol">香</text>商品</view>
      <view class="bottom-item" @tap="goOrders"><text class="bottom-symbol">单</text>我的订单</view>
      <view class="bottom-item active"><text class="bottom-symbol">我</text>我的</view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { fetchShopConfig } from '../../common/api.js'
import { fallbackShop } from '../../common/config.js'

const user = reactive({ avatarUrl: '', nickName: '' })
const shop = ref(fallbackShop)
const loggedIn = computed(() => Boolean(user.nickName))

onShow(async () => {
  const saved = uni.getStorageSync('mxg_user') || {}
  user.avatarUrl = saved.avatarUrl || ''
  user.nickName = saved.nickName || ''
  shop.value = await fetchShopConfig()
})

function login() {
  uni.getUserProfile({
    desc: '用于展示昵称和头像',
    success(res) {
      user.avatarUrl = res.userInfo.avatarUrl
      user.nickName = res.userInfo.nickName
      uni.setStorageSync('mxg_user', { avatarUrl: user.avatarUrl, nickName: user.nickName })
      uni.login()
    },
    fail() {
      uni.showToast({ title: '已取消登录', icon: 'none' })
    }
  })
}

function logout() {
  uni.removeStorageSync('mxg_user')
  user.avatarUrl = ''
  user.nickName = ''
}

function callShop() {
  uni.makePhoneCall({ phoneNumber: shop.value.contact_phone })
}

function goHome() {
  uni.reLaunch({ url: '/pages/index/index' })
}

function goProducts() {
  uni.navigateTo({ url: '/pages/products/products' })
}

function goOrders() {
  uni.navigateTo({ url: '/pages/orders/orders' })
}
</script>

<style scoped lang="scss">
.profile {
  padding-bottom: calc(160rpx + env(safe-area-inset-bottom));
}

.hero {
  margin: 44rpx 32rpx;
  padding: 56rpx 34rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar {
  width: 154rpx;
  height: 154rpx;
  border-radius: 999rpx;
  background: #efe7d9;
}

.placeholder {
  line-height: 154rpx;
  text-align: center;
  color: #9e2016;
  font-size: 54rpx;
  font-weight: 900;
}

.name {
  margin-top: 28rpx;
  color: #1e1b13;
  font-size: 32rpx;
  font-weight: 900;
  text-align: center;
}

.login-btn {
  width: 300rpx;
  height: 84rpx;
  margin-top: 34rpx;
  font-size: 28rpx;
}

.entry-list {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
  margin: 0 32rpx;
}

.entry {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 34rpx 32rpx;
  color: #1e1b13;
  background: #fbf3e4;
  border-radius: 30rpx;
  font-size: 30rpx;
  font-weight: 900;
}
</style>
