export const MERCHANT_PASSWORD = '19791214' // 修改此处设置商家密码

const KEY = 'mxg_merchant_logged_in'

export function isLoggedIn() {
  return uni.getStorageSync(KEY) === true
}

export function loginWithPassword(password) {
  if (MERCHANT_PASSWORD && password !== MERCHANT_PASSWORD) {
    return false
  }
  uni.setStorageSync(KEY, true)
  return true
}

export function logoutMerchant() {
  uni.removeStorageSync(KEY)
}

export function requireMerchantLogin() {
  if (!isLoggedIn()) {
    uni.reLaunch({ url: '/pages/login/login' })
    return false
  }
  return true
}
