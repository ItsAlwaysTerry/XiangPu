const db = uniCloud.database()
const collection = db.collection('orders')

function getUid(ctx) {
  const info = ctx.getClientInfo ? ctx.getClientInfo() : {}
  return info.uid || info.openid || info.deviceId || 'anonymous'
}

function normalizeItems(items) {
  if (!Array.isArray(items) || !items.length) return []
  return items.map((item) => ({
    product_id: item.product_id || item._id,
    name: item.name,
    price: Number(item.price || 0),
    quantity: Number(item.quantity || 1),
    image: item.image || ''
  }))
}

function calcTotal(items) {
  return items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0)
}

module.exports = {
  async create(params = {}) {
    const items = normalizeItems(params.items)
    if (!items.length) return { errCode: 'PARAM_ERROR', errMsg: '订单商品不能为空' }
    const now = Date.now()
    const order = {
      _openid: getUid(this),
      order_no: `MXG${now}${Math.floor(Math.random() * 900 + 100)}`,
      items,
      total_price: calcTotal(items),
      delivery_type: params.delivery_type === 'pickup' ? 'pickup' : 'delivery',
      address: params.delivery_type === 'pickup' ? {} : (params.address || {}),
      status: 'pending',
      remark: params.remark || '',
      create_time: now,
      update_time: now
    }
    const res = await collection.add(order)
    return { errCode: 0, data: { _id: res.id, ...order } }
  },

  async getMyOrders(params = {}) {
    const where = { _openid: getUid(this) }
    if (params.status) where.status = params.status
    const res = await collection.where(where).orderBy('create_time', 'desc').get()
    return { errCode: 0, data: res.data }
  },

  async getMerchantOrders(params = {}) {
    const where = {}
    if (params.status) where.status = params.status
    const res = await collection.where(where).orderBy('create_time', 'desc').get()
    return { errCode: 0, data: res.data }
  },

  async updateStatus(params = {}) {
    const allowed = ['pending', 'accepted', 'delivering', 'delivered', 'completed', 'cancelled']
    if (!params.id || !allowed.includes(params.status)) {
      return { errCode: 'PARAM_ERROR', errMsg: '订单 id 或状态不正确' }
    }
    await collection.doc(params.id).update({
      status: params.status,
      update_time: Date.now()
    })
    return { errCode: 0 }
  },

  async cancel(params = {}) {
    if (!params.id) return { errCode: 'PARAM_ERROR', errMsg: '缺少订单 id' }
    await collection.doc(params.id).update({
      status: 'cancelled',
      update_time: Date.now()
    })
    return { errCode: 0 }
  }
}
