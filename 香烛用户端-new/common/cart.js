const CART_KEY = 'mxg_cart'

export function getCart() {
  return uni.getStorageSync(CART_KEY) || []
}

export function setCart(items) {
  uni.setStorageSync(CART_KEY, items)
}

export function clearCart() {
  uni.removeStorageSync(CART_KEY)
}

export function addToCart(product, quantity = 1) {
  const items = getCart()
  const found = items.find((item) => item.product_id === product._id)
  if (found) {
    found.quantity += quantity
  } else {
    items.push({
      product_id: product._id,
      name: product.name,
      price: Number(product.price || 0),
      image: product.image,
      category: product.category,
      quantity
    })
  }
  setCart(items)
  return items
}

export function updateQuantity(productId, quantity) {
  const items = getCart()
    .map((item) => item.product_id === productId ? { ...item, quantity } : item)
    .filter((item) => item.quantity > 0)
  setCart(items)
  return items
}

export function cartTotal(items = getCart()) {
  return items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0)
}

export function cartCount(items = getCart()) {
  return items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
}
