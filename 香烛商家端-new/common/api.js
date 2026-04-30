import { categories as fallbackCategories, fallbackProducts, fallbackShop } from './config.js'

async function callObject(name, method, data = {}) {
  try {
    const object = uniCloud.importObject(name)
    return await object[method](data)
  } catch (error) {
    console.warn(`${name}.${method} 调用失败，使用本地兜底`, error)
    throw error
  }
}

function normalizeOrder(order) {
  return order && order.status === 'done' ? { ...order, status: 'completed' } : order
}

function normalizeOrders(orders = []) {
  return orders.map(normalizeOrder)
}

export async function fetchProducts(params = {}) {
  try {
    const res = await callObject('products', 'getList', params)
    return res.data || []
  } catch (error) {
    return uni.getStorageSync('mxg_local_products') || fallbackProducts
  }
}

export async function saveProduct(data) {
  return await callObject('products', 'save', data)
}

export async function toggleProductSale(id, is_on_sale) {
  return await callObject('products', 'toggleSale', { id, is_on_sale })
}

export async function fetchOrders(params = {}) {
  try {
    const res = await callObject('orders', 'getMerchantOrders', params)
    return normalizeOrders(res.data || [])
  } catch (error) {
    return normalizeOrders(uni.getStorageSync('mxg_mock_orders') || [])
  }
}

export async function updateOrderStatus(id, status) {
  try {
    return await callObject('orders', 'updateStatus', { id, status })
  } catch (error) {
    const orders = uni.getStorageSync('mxg_mock_orders') || []
    uni.setStorageSync('mxg_mock_orders', orders.map((order) => order._id === id ? { ...order, status } : order))
    return { errCode: 0 }
  }
}

export async function fetchShopConfig() {
  try {
    const res = await callObject('shop', 'getConfig')
    const config = { ...fallbackShop, ...(res.data || {}) }
    uni.setStorageSync('mxg_shop_config', config)
    return config
  } catch (error) {
    return { ...fallbackShop, ...(uni.getStorageSync('mxg_shop_config') || {}) }
  }
}

export async function updateShopConfig(data) {
  const res = await callObject('shop', 'updateConfig', data)
  uni.setStorageSync('mxg_shop_config', { ...fallbackShop, ...data, ...(res.data || {}) })
  return res
}

export function normalizeCategories(list) {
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

export async function ensureCategory(name) {
  const trimmed = String(name || '').trim()
  if (!trimmed) return null
  const config = await fetchShopConfig()
  const categories = normalizeCategories(config.categories)
  const existing = categories.find((item) => item.name === trimmed)
  if (existing) return existing
  const next = [
    ...categories,
    {
      name: trimmed,
      icon: trimmed.slice(0, 1),
      description: '',
      sort: categories.length + 1,
      is_enabled: true
    }
  ]
  try {
    await updateShopConfig({ ...config, categories: next })
  } catch (error) {
    uni.setStorageSync('mxg_shop_config', { ...config, categories: next })
  }
  return next[next.length - 1]
}
