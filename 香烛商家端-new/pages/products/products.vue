<template>
  <view class="page">
    <view class="merchant-nav">
      <view>
        <text class="merchant-title big serif">商品管理</text>
        <text class="sub">共有 {{ onSaleCount }} 件雅器在售</text>
      </view>
      <button class="primary-btn add-top" @tap="openEditor()">新增商品</button>
    </view>

    <view class="body">
      <view class="product-grid">
        <view v-for="product in products" :key="product._id" class="product-card">
          <image class="product-image" :src="product.image" mode="aspectFill" />
          <view class="product-info">
            <view class="product-head">
              <text class="product-name serif">{{ product.name }}</text>
              <view class="sale-switch" @tap="toggleSale(product)">
                <text>{{ product.is_on_sale ? '上架' : '下架' }}</text>
                <view class="switch-track" :class="{ active: product.is_on_sale }">
                  <view></view>
                </view>
              </view>
            </view>
            <text class="desc">{{ product.description }}</text>
            <view class="price-line">
              <text class="yuan serif">¥</text>
              <text class="price-number serif">{{ money(product.price) }}</text>
            </view>
            <text class="category">分类：{{ product.category }}</text>
            <text v-if="product.is_featured" class="featured-tag">匠心优选</text>
            <view class="actions">
              <button @tap="openEditor(product)">编辑</button>
              <button class="more">...</button>
            </view>
          </view>
        </view>
      </view>
      <text class="more-link serif">阅读更多商品档案</text>
    </view>

    <view v-if="editing" class="modal" @tap="closeEditor">
      <view class="editor" @tap.stop>
        <text class="editor-title serif">{{ form._id ? '编辑商品' : '新增商品' }}</text>
        <input v-model="form.name" placeholder="商品名称" />
        <input :value="form.price" type="text" placeholder="价格" confirm-type="done" @input="onPriceInput" />
        <text class="field-label">商品分类</text>
        <scroll-view scroll-x class="category-picker" show-scrollbar="false">
          <view class="category-picker-row">
            <view
              v-for="category in categories"
              :key="category.name"
              class="category-chip"
              :class="{ active: form.category === category.name }"
              @tap="form.category = category.name"
            >
              <text>{{ category.name }}</text>
              <text class="chip-close" @tap.stop="removeCategory(category)">×</text>
            </view>
            <view class="category-chip add" @tap="addCategory">+ 新增分类</view>
          </view>
        </scroll-view>
        <text class="field-label">商品主图</text>
        <text class="hint">用户端商品卡片按正方形裁切展示，建议上传 800 × 800 正方形图片。</text>
        <view class="main-preview-row">
          <view class="image-uploader main-image" @tap="uploadMainImage">
            <image v-if="form.image" :src="form.image" mode="aspectFill" />
            <text v-else>+</text>
          </view>
          <view class="mini-preview-card">
            <image v-if="form.image" :src="form.image" mode="aspectFill" />
            <view v-else class="mini-placeholder">预览</view>
            <text class="mini-name">{{ form.name || '商品名称' }}</text>
            <text class="mini-price">¥{{ form.price || '0' }}</text>
          </view>
        </view>
        <textarea v-model="form.description" placeholder="商品描述" />
        <text class="field-label">商品详情图</text>
        <text class="hint">建议宽 750，高度不限；详情页会按原图宽度展示，适合放长图和说明文字。</text>
        <view class="detail-images">
          <view v-for="(image, index) in form.detail_images" :key="`${image}-${index}`" class="detail-thumb">
            <image :src="image" mode="aspectFill" />
            <text class="remove-img" @tap="removeDetailImage(index)">×</text>
          </view>
          <view class="detail-thumb add-thumb" @tap="uploadDetailImage">+</view>
        </view>
        <view class="switch-row">
          <text>设为匠心优选</text>
          <switch :checked="form.is_featured" color="#9E2016" @change="form.is_featured = $event.detail.value" />
        </view>
        <view class="editor-actions">
          <button class="cancel" @tap="closeEditor">取消</button>
          <button class="primary-btn save" @tap="save">保存</button>
        </view>
      </view>
    </view>

    <view class="merchant-bottom">
      <view class="merchant-bottom-item" @tap="goOrders"><text class="bottom-symbol">单</text>订单管理</view>
      <view class="merchant-bottom-item active"><text class="bottom-symbol">品</text>商品管理</view>
      <view class="merchant-bottom-item" @tap="goStats"><text class="bottom-symbol">数</text>流水统计</view>
      <view class="merchant-bottom-item" @tap="goSettings"><text class="bottom-symbol">设</text>店铺设置</view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onBackPress, onShow } from '@dcloudio/uni-app'
import { ensureCategory, fetchProducts, fetchShopConfig, normalizeCategories, saveProduct, toggleProductSale, updateShopConfig } from '../../common/api.js'
import { fallbackProducts } from '../../common/config.js'
import { requireMerchantLogin } from '../../common/auth.js'
import { chooseAndUploadImage } from '../../common/upload.js'

const products = ref([])
const editing = ref(false)
const form = reactive(emptyForm())
const categories = ref([])

const onSaleCount = computed(() => products.value.filter((item) => item.is_on_sale).length)

onShow(async () => {
  if (!requireMerchantLogin()) return
  categories.value = normalizeCategories((await fetchShopConfig()).categories)
  products.value = await fetchProducts({ pageSize: 50 })
})

onBackPress(() => {
  if (editing.value) {
    closeEditor()
    return true
  }
  return false
})

function openEditor(product) {
  Object.assign(form, product ? { ...product } : emptyForm())
  form.price = formatPriceInput(form.price)
  form.detail_images = Array.isArray(form.detail_images) ? form.detail_images : []
  editing.value = true
}

function closeEditor() {
  editing.value = false
}

async function save() {
  const price = parsePrice(form.price)
  if (!form.name || price === null) {
    uni.showToast({ title: '请填写商品名称和价格', icon: 'none' })
    return
  }
  if (isTempImage(form.image) || (form.detail_images || []).some(isTempImage)) {
    uni.showToast({ title: '图片未上传成功，请重新上传', icon: 'none' })
    return
  }
  try {
    await saveProduct(normalizeForm())
    products.value = await fetchProducts({ pageSize: 50 })
  } catch (error) {
    const local = uni.getStorageSync('mxg_local_products') || fallbackProducts
    const data = { ...normalizeForm(), _id: form._id || `local_${Date.now()}` }
    const next = form._id ? local.map((item) => item._id === form._id ? data : item) : [data, ...local]
    uni.setStorageSync('mxg_local_products', next)
    products.value = next
  }
  closeEditor()
}

async function toggleSale(product) {
  product.is_on_sale = !product.is_on_sale
  try {
    await toggleProductSale(product._id, product.is_on_sale)
  } catch (error) {
    uni.showToast({ title: '本地已更新', icon: 'none' })
  }
}

function emptyForm() {
  return {
    _id: '',
    name: '',
    price: '',
    image: '',
    description: '',
    category: '香烛',
    stock: 999,
    is_on_sale: true,
    detail_images: [],
    is_featured: false,
    featured_sort: 0,
    sort: 0
  }
}

function normalizeForm() {
  const price = parsePrice(form.price)
  return {
    ...form,
    price: price === null ? 0 : price,
    stock: 999,
    featured_sort: form.is_featured ? (Number(form.featured_sort || 0) || Date.now()) : 0,
    sort: Number(form.sort || 0) || Date.now(),
    detail_images: Array.isArray(form.detail_images) ? form.detail_images.filter(Boolean) : [],
    is_on_sale: form.is_on_sale !== false,
    is_featured: Boolean(form.is_featured)
  }
}

function onPriceInput(event) {
  form.price = formatPriceInput(event.detail.value)
}

function formatPriceInput(value) {
  const text = String(value ?? '')
    .replace(/[，。]/g, '.')
    .replace(/[^\d.]/g, '')
  const parts = text.split('.')
  const integer = parts[0] || ''
  const decimal = parts.slice(1).join('').slice(0, 2)
  return parts.length > 1 ? `${integer}.${decimal}` : integer
}

function parsePrice(value) {
  const text = formatPriceInput(value)
  if (!text || text === '.') return null
  const price = Number(text)
  return Number.isFinite(price) ? price : null
}

async function uploadMainImage() {
  const image = await chooseAndUploadImage('products/main', {
    onPreview: (tempFilePath) => {
      form.image = tempFilePath
    }
  })
  if (image) form.image = image
}

async function uploadDetailImage() {
  const image = await chooseAndUploadImage('products/detail')
  if (image) form.detail_images.push(image)
}

function removeDetailImage(index) {
  form.detail_images.splice(index, 1)
}

function addCategory() {
  uni.showModal({
    title: '新增分类',
    editable: true,
    placeholderText: '请输入分类名称',
    success: async (res) => {
      if (!res.confirm) return
      const category = await ensureCategory(res.content)
      if (!category) return
      categories.value = normalizeCategories([...(categories.value || []), category])
      form.category = category.name
    }
  })
}

async function removeCategory(category) {
  if (!category || !category.name) return
  uni.showModal({
    title: '删除分类',
    content: '如果分类下已有商品，会改为停用分类，避免用户端商品找不到入口。',
    confirmText: '继续',
    success: async (res) => {
      if (!res.confirm) return
      const allProducts = await fetchProducts({ pageSize: 100 })
      const shop = await fetchShopConfig()
      const next = normalizeCategories(shop.categories)
      const targetIndex = next.findIndex((item) => item.name === category.name)
      if (targetIndex < 0) return
      const used = allProducts.some((product) => product.category === category.name)
      if (used) {
        next[targetIndex].is_enabled = false
        uni.showToast({ title: '已有商品，已停用分类', icon: 'none' })
      } else {
        next.splice(targetIndex, 1)
        if (form.category === category.name) form.category = next[0] ? next[0].name : ''
      }
      await updateShopConfig({ ...shop, categories: next })
      categories.value = normalizeCategories(next)
    }
  })
}

function goOrders() {
  uni.navigateTo({ url: '/pages/orders/orders' })
}

function goSettings() {
  uni.navigateTo({ url: '/pages/settings/settings' })
}

function goStats() {
  uni.navigateTo({ url: '/pages/stats/stats' })
}

function money(value) {
  const amount = Number(value || 0)
  return amount.toFixed(2).replace(/\.?0+$/, '')
}

function isTempImage(image) {
  return /^(wxfile:\/\/|http:\/\/tmp\/|https:\/\/tmp\/|file:\/\/|blob:)/.test(String(image || ''))
}
</script>

<style scoped lang="scss">
.merchant-nav {
  align-items: flex-end;
}

.big {
  display: block;
  font-size: 62rpx;
}

.sub {
  display: block;
  margin-top: 10rpx;
  color: #59413d;
  font-size: 26rpx;
}

.add-top {
  width: 180rpx;
  height: 72rpx;
}

.body {
  width: 100%;
  max-width: 100vw;
  min-height: calc(100vh - 220rpx);
  padding: 30rpx 28rpx calc(210rpx + env(safe-area-inset-bottom));
  overflow-x: hidden;
}

.product-grid {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
}

.product-card {
  display: flex;
  gap: 26rpx;
  padding: 26rpx;
  border-radius: 38rpx;
  background: #fbf3e4;
}

.product-image {
  width: 220rpx;
  height: 286rpx;
  border-radius: 28rpx;
  background: #e9e2d3;
}

.product-info {
  flex: 1;
  min-width: 0;
}

.product-head,
.sale-switch,
.actions,
.price-line {
  display: flex;
  align-items: center;
}

.product-head {
  justify-content: space-between;
  gap: 12rpx;
}

.product-name {
  font-size: 36rpx;
  font-weight: 900;
}

.sale-switch {
  gap: 8rpx;
  color: #59413d;
  font-size: 21rpx;
  font-weight: 900;
}

.switch-track {
  width: 70rpx;
  height: 36rpx;
  padding: 5rpx;
  border-radius: 999rpx;
  background: #e9e2d3;
}

.switch-track view {
  width: 26rpx;
  height: 26rpx;
  border-radius: 999rpx;
  background: #fff;
}

.switch-track.active {
  background: #9e2016;
}

.switch-track.active view {
  margin-left: auto;
}

.desc {
  display: block;
  margin-top: 12rpx;
  color: #59413d;
  font-size: 24rpx;
  line-height: 1.5;
}

.price-line {
  margin-top: 18rpx;
  color: #1e1b13;
}

.yuan {
  color: #9e2016;
}

.price-number {
  margin-left: 6rpx;
  font-size: 56rpx;
  font-weight: 900;
}

.category {
  display: block;
  color: #59413d;
  font-size: 25rpx;
}

.featured-tag {
  display: inline-block;
  margin-top: 12rpx;
  padding: 8rpx 18rpx;
  color: #9e2016;
  background: rgba(158, 32, 22, 0.08);
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 900;
}

.actions {
  gap: 16rpx;
  margin-top: 24rpx;
}

.actions button {
  height: 64rpx;
  padding: 0 34rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1e1b13;
  background: #e9e2d3;
  border-radius: 18rpx;
  font-weight: 900;
  line-height: 1;
}

.actions .more {
  width: 72rpx;
  padding: 0;
}

.more-link {
  display: block;
  padding: 70rpx 0 20rpx;
  color: #59413d;
  text-align: center;
  font-size: 30rpx;
  font-weight: 900;
}

.modal {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: flex-start;
  padding-top: calc(var(--status-bar-height) + 28rpx);
  background: rgba(30, 27, 19, 0.28);
  overflow-y: auto;
}

.editor {
  width: 100%;
  max-height: calc(100vh - var(--status-bar-height) - 56rpx);
  overflow-y: auto;
  padding: 38rpx 34rpx calc(38rpx + env(safe-area-inset-bottom));
  background: #fff8ef;
  border-radius: 36rpx;
}

.editor-title {
  display: block;
  margin-bottom: 22rpx;
  font-size: 42rpx;
  font-weight: 900;
}

input,
textarea {
  width: 100%;
  min-height: 78rpx;
  margin-top: 16rpx;
  padding: 0 24rpx;
  background: #e9e2d3;
  border-radius: 20rpx;
  font-size: 28rpx;
}

.field-label {
  display: block;
  margin: 22rpx 0 12rpx;
  color: #59413d;
  font-size: 24rpx;
  font-weight: 900;
}

.category-picker {
  white-space: nowrap;
  margin-bottom: 16rpx;
}

.category-picker-row {
  display: flex;
  gap: 14rpx;
}

.category-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  height: 64rpx;
  padding: 0 28rpx;
  color: #59413d;
  background: #e9e2d3;
  border-radius: 999rpx;
  font-size: 25rpx;
  font-weight: 900;
}

.category-chip.active {
  color: #fff;
  background: #9e2016;
}

.chip-close {
  width: 30rpx;
  height: 30rpx;
  border-radius: 999rpx;
  text-align: center;
  line-height: 28rpx;
  color: #fff;
  background: rgba(30, 27, 19, 0.28);
  font-size: 22rpx;
}

.category-chip.active .chip-close {
  background: rgba(255, 255, 255, 0.32);
}

.category-chip.add {
  color: #9e2016;
  background: rgba(158, 32, 22, 0.08);
}

textarea {
  min-height: 120rpx;
  padding-top: 20rpx;
}

.hint {
  display: block;
  margin: 0 0 14rpx;
  color: #7b625c;
  font-size: 22rpx;
  line-height: 1.55;
}

.image-uploader,
.detail-thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9e2016;
  background: #e9e2d3;
  border-radius: 24rpx;
  font-size: 54rpx;
  font-weight: 900;
}

.main-preview-row {
  display: flex;
  align-items: flex-start;
  gap: 22rpx;
}

.main-image {
  width: 260rpx;
  height: 260rpx;
  flex-shrink: 0;
  overflow: hidden;
}

.mini-preview-card {
  width: 208rpx;
  padding: 12rpx;
  background: #fbf3e4;
  border-radius: 24rpx;
}

.mini-preview-card image,
.mini-placeholder {
  width: 184rpx;
  height: 184rpx;
  border-radius: 20rpx;
  background: #e9e2d3;
}

.mini-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9e2016;
  font-size: 24rpx;
  font-weight: 900;
}

.mini-name,
.mini-price {
  display: block;
}

.mini-name {
  margin-top: 10rpx;
  color: #1e1b13;
  font-size: 22rpx;
  font-weight: 900;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mini-price {
  margin-top: 6rpx;
  color: #9e2016;
  font-size: 24rpx;
  font-weight: 900;
}

.image-uploader image,
.detail-thumb image {
  width: 100%;
  height: 100%;
}

.detail-images {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.detail-thumb {
  position: relative;
  width: 150rpx;
  height: 150rpx;
  overflow: hidden;
}

.add-thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.remove-img {
  position: absolute;
  right: 8rpx;
  top: 8rpx;
  width: 34rpx;
  height: 34rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  color: #fff;
  background: rgba(30, 27, 19, 0.62);
  font-size: 26rpx;
  line-height: 1;
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 18rpx;
  padding: 18rpx 22rpx;
  background: #e9e2d3;
  border-radius: 20rpx;
  font-weight: 900;
}

.editor-actions {
  display: flex;
  gap: 18rpx;
  margin-top: 26rpx;
}

.cancel,
.save {
  flex: 1;
  height: 82rpx;
  border-radius: 999rpx;
  font-weight: 900;
}

.cancel {
  color: #1e1b13;
  background: #e9e2d3;
}
</style>
