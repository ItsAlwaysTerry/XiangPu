import { fallbackProducts, fallbackShop } from './config.js'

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

export async function fetchShopConfig() {
  try {
    const res = await callObject('shop', 'getConfig')
    return { ...fallbackShop, ...(res.data || {}) }
  } catch (error) {
    return fallbackShop
  }
}

export async function fetchProducts(params = {}) {
  try {
    const res = await callObject('products', 'getList', params)
    return res.data || []
  } catch (error) {
    return fallbackProducts.filter((product) => {
      if (params.is_on_sale !== undefined && product.is_on_sale !== params.is_on_sale) return false
      if (params.category && product.category !== params.category) return false
      return true
    })
  }
}

export async function fetchProductDetail(id) {
  try {
    const res = await callObject('products', 'getDetail', { id })
    if (res.data) return res.data
  } catch (error) {
    // Fall through to local fallback.
  }
  const local = uni.getStorageSync('mxg_local_products') || fallbackProducts
  return local.find((product) => product._id === id) || null
}

export async function createOrder(data) {
  return await callObject('orders', 'create', data)
}

export async function fetchMyOrders(params = {}) {
  try {
    const res = await callObject('orders', 'getMyOrders', params)
    return normalizeOrders(res.data || [])
  } catch (error) {
    return normalizeOrders(uni.getStorageSync('mxg_mock_orders') || [])
  }
}

export async function cancelOrder(id) {
  try {
    return await callObject('orders', 'cancel', { id })
  } catch (error) {
    const orders = uni.getStorageSync('mxg_mock_orders') || []
    const next = orders.map((order) => order._id === id ? { ...order, status: 'cancelled' } : order)
    uni.setStorageSync('mxg_mock_orders', next)
    return { errCode: 0 }
  }
}

export function saveMockOrder(order) {
  const orders = uni.getStorageSync('mxg_mock_orders') || []
  uni.setStorageSync('mxg_mock_orders', [order, ...orders])
}
