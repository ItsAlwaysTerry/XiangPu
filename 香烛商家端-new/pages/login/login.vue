<template>
  <view class="login-page">
    <view class="login-card">
      <view class="logo serif">墨</view>
      <text class="title serif">商家后台</text>
      <text class="subtitle">Modern Scholar Ledger</text>
      <input v-model="password" password placeholder="请输入商家密码" />
      <button class="primary-btn enter-btn" @tap="enter">进入</button>
      <text class="hint">默认未设置密码，可在 common/auth.js 中修改。</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { isLoggedIn, loginWithPassword } from '../../common/auth.js'

const password = ref('')

onShow(() => {
  if (isLoggedIn()) {
    uni.reLaunch({ url: '/pages/orders/orders' })
  }
})

function enter() {
  if (!loginWithPassword(password.value)) {
    uni.showToast({ title: '密码错误', icon: 'none' })
    return
  }
  uni.reLaunch({ url: '/pages/orders/orders' })
}
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 56rpx;
  background: #fff8ef;
}

.login-card {
  width: 100%;
  padding: 64rpx 42rpx;
  text-align: center;
  background: #fbf3e4;
  border-radius: 36rpx;
  box-shadow: 0 36rpx 80rpx rgba(30, 27, 19, 0.05);
}

.logo {
  width: 130rpx;
  height: 130rpx;
  margin: 0 auto 32rpx;
  line-height: 130rpx;
  text-align: center;
  color: #fff;
  background: linear-gradient(135deg, #9e2016, #c0392b);
  border-radius: 999rpx;
  font-size: 64rpx;
  font-weight: 900;
}

.title,
.subtitle,
.hint {
  display: block;
}

.title {
  font-size: 52rpx;
  font-weight: 900;
}

.subtitle {
  margin-top: 12rpx;
  color: #59413d;
  font-size: 22rpx;
  letter-spacing: 4rpx;
}

input {
  height: 92rpx;
  margin-top: 52rpx;
  padding: 0 30rpx;
  color: #1e1b13;
  background: #e9e2d3;
  border-radius: 24rpx;
  text-align: left;
  font-size: 30rpx;
}

.enter-btn {
  width: 100%;
  height: 92rpx;
  margin-top: 30rpx;
  font-size: 31rpx;
}

.hint {
  margin-top: 26rpx;
  color: #59413d;
  font-size: 23rpx;
}
</style>
