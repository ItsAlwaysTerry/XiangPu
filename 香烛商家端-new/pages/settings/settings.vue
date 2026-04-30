<template>
  <view class="page">
    <view class="merchant-nav">
      <text class="merchant-title serif">店铺设置</text>
    </view>

    <scroll-view scroll-y class="body">
      <view class="form surface">
        <label>店铺名称</label>
        <input v-model="form.shop_name" />
        <label>公告内容</label>
        <textarea v-model="form.notice" />
        <label>首页展示框小标题</label>
        <input v-model="form.hero_kicker" />
        <label>首页展示框主标题</label>
        <input v-model="form.hero_title" />
        <label>首页展示图</label>
        <text class="hint">建议 750 × 386，约 1.94:1；下方预览就是用户端首页展示框的裁切效果。</text>
        <view class="image-uploader hero-upload" @tap="uploadHeroImage">
          <image v-if="form.hero_image" :src="form.hero_image" mode="aspectFill" />
          <text v-else>+</text>
        </view>
        <label>营业时间描述</label>
        <input v-model="form.business_hours" />
        <label>客服电话</label>
        <input v-model="form.contact_phone" type="number" />
        <view class="switch-row">
          <text>是否营业</text>
          <switch :checked="form.is_open" color="#9E2016" @change="form.is_open = $event.detail.value" />
        </view>
      </view>

      <view class="form surface category-form">
        <view class="form-head">
          <view>
            <text class="form-title serif">商品分类</text>
            <text class="form-sub">首页显示启用分类中排序前 5 个</text>
          </view>
          <button class="add-category" @tap="addCategory">新增</button>
        </view>
        <view v-for="(category, index) in form.categories" :key="index" class="category-editor">
          <view class="category-row">
            <input v-model="category.name" placeholder="分类名称" />
            <input v-model="category.icon" class="icon-input" placeholder="图标字" />
          </view>
          <textarea v-model="category.description" placeholder="分类说明" />
          <view class="category-row">
            <input v-model="category.sort" type="number" placeholder="排序" />
            <view class="enable-row">
              <text>启用</text>
              <switch :checked="category.is_enabled !== false" color="#9E2016" @change="category.is_enabled = $event.detail.value" />
            </view>
          </view>
          <button class="delete-category" @tap="removeCategory(index)">删除分类</button>
        </view>
      </view>
    </scroll-view>

    <view class="save-bar">
      <button class="primary-btn save-btn" :loading="saving" @tap="save">保存并更新小程序</button>
    </view>

    <view class="merchant-bottom">
      <view class="merchant-bottom-item" @tap="goOrders"><text class="bottom-symbol">单</text>订单管理</view>
      <view class="merchant-bottom-item" @tap="goProducts"><text class="bottom-symbol">品</text>商品管理</view>
      <view class="merchant-bottom-item" @tap="goStats"><text class="bottom-symbol">数</text>流水统计</view>
      <view class="merchant-bottom-item active"><text class="bottom-symbol">设</text>店铺设置</view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { fetchProducts, fetchShopConfig, updateShopConfig } from '../../common/api.js'
import { categories as fallbackCategories, fallbackShop } from '../../common/config.js'
import { requireMerchantLogin } from '../../common/auth.js'
import { chooseAndUploadImage } from '../../common/upload.js'

const form = reactive({ ...fallbackShop })
const saving = ref(false)

onShow(async () => {
  if (!requireMerchantLogin()) return
  Object.assign(form, normalizeConfig(await fetchShopConfig()))
})

async function save() {
  saving.value = true
  try {
    await updateShopConfig({
      ...form,
      categories: normalizeCategories(form.categories)
    })
    uni.showModal({
      title: '已更新',
      content: '店铺设置已保存，用户端重新进入首页后会看到最新内容。',
      showCancel: false
    })
  } catch (error) {
    uni.setStorageSync('mxg_shop_config', { ...form })
    uni.showToast({ title: '已保存到本地', icon: 'none' })
  } finally {
    saving.value = false
  }
}

function normalizeConfig(config) {
  return {
    ...fallbackShop,
    ...config,
    categories: normalizeCategories(config.categories)
  }
}

function normalizeCategories(list) {
  const source = Array.isArray(list) && list.length ? list : fallbackCategories
  return source
    .filter((item) => item && item.name)
    .map((item, index) => ({
      name: item.name,
      icon: item.icon || item.name.slice(0, 1),
      description: item.description || '',
      sort: Number(item.sort || index + 1),
      is_enabled: item.is_enabled !== false
    }))
    .sort((a, b) => Number(a.sort || 0) - Number(b.sort || 0))
}

function addCategory() {
  form.categories.push({
    name: '',
    icon: '',
    description: '',
    sort: form.categories.length + 1,
    is_enabled: true
  })
}

function removeCategory(index) {
  const category = form.categories[index]
  if (!category) return
  uni.showModal({
    title: '删除分类',
    content: '正在检查该分类下是否已有商品。有商品时会改为停用分类，不会直接删除。',
    confirmText: '继续',
    success: async (res) => {
      if (!res.confirm) return
      const products = await fetchProducts({ category: category.name, pageSize: 1 })
      const used = products.length > 0
      if (used) {
        category.is_enabled = false
        uni.showToast({ title: '已有商品，已改为停用', icon: 'none' })
      } else {
        form.categories.splice(index, 1)
      }
    }
  })
}

async function uploadHeroImage() {
  const image = await chooseAndUploadImage('shop/hero')
  if (image) form.hero_image = image
}

function goOrders() {
  uni.navigateTo({ url: '/pages/orders/orders' })
}

function goProducts() {
  uni.navigateTo({ url: '/pages/products/products' })
}

function goStats() {
  uni.navigateTo({ url: '/pages/stats/stats' })
}
</script>

<style scoped lang="scss">
.body {
  width: 100%;
  max-width: 100vw;
  height: calc(100vh - 180rpx);
  padding: 30rpx 54rpx 300rpx 28rpx;
  overflow-x: hidden;
}

.form {
  padding: 34rpx 44rpx 34rpx 30rpx;
}

.category-form {
  margin-top: 30rpx;
}

.form-head,
.category-row,
.enable-row {
  display: flex;
  align-items: center;
}

.form-head {
  justify-content: space-between;
  gap: 24rpx;
  margin-bottom: 22rpx;
}

.form-title,
.form-sub {
  display: block;
}

.form-title {
  font-size: 38rpx;
  font-weight: 900;
}

.form-sub {
  margin-top: 8rpx;
  color: #59413d;
  font-size: 22rpx;
}

.add-category,
.delete-category {
  height: 62rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  font-size: 24rpx;
  font-weight: 900;
  line-height: 1;
}

.add-category {
  color: #fff;
  background: #9e2016;
}

.delete-category {
  margin-top: 16rpx;
  color: #9e2016;
  background: #efe7d9;
}

.category-editor {
  padding: 22rpx 0;
}

.category-row {
  gap: 18rpx;
  padding-right: 6rpx;
}

.icon-input {
  width: 150rpx;
  flex: none;
}

.enable-row {
  flex: 1;
  justify-content: space-between;
  gap: 18rpx;
  min-height: 84rpx;
  padding: 0 26rpx 0 20rpx;
  background: #e9e2d3;
  border-radius: 22rpx;
  font-weight: 900;
}

label {
  display: block;
  margin: 26rpx 0 12rpx;
  color: #59413d;
  font-size: 24rpx;
  font-weight: 900;
}

label:first-child {
  margin-top: 0;
}

.hint {
  display: block;
  margin: 0 0 14rpx;
  color: #7b625c;
  font-size: 22rpx;
  line-height: 1.55;
}

input,
textarea {
  width: 100%;
  min-height: 84rpx;
  padding: 0 26rpx;
  color: #1e1b13;
  background: #e9e2d3;
  border-radius: 22rpx;
  font-size: 28rpx;
}

textarea {
  min-height: 150rpx;
  padding-top: 22rpx;
}

.image-uploader {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9e2016;
  background: #e9e2d3;
  border-radius: 24rpx;
  font-size: 54rpx;
  font-weight: 900;
}

.hero-upload {
  width: 100%;
  height: 260rpx;
  overflow: hidden;
}

.hero-upload image {
  width: 100%;
  height: 100%;
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 28rpx;
  padding: 24rpx 34rpx 24rpx 26rpx;
  background: #e9e2d3;
  border-radius: 24rpx;
  font-weight: 900;
}

.save-btn {
  height: 92rpx;
  font-size: 30rpx;
}

.save-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(116rpx + env(safe-area-inset-bottom));
  z-index: 45;
  padding: 18rpx 54rpx 18rpx 32rpx;
  background: rgba(255, 248, 239, 0.94);
  backdrop-filter: blur(18px);
}
</style>
