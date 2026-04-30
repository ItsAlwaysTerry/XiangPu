const db = uniCloud.database()
const dbCmd = db.command
const collection = db.collection('orders')
const DEFAULT_PAGE_SIZE = 50
const MAX_PAGE_SIZE = 100

function getPageOptions(params = {}) {
  const page = Math.max(Number(params.page || 1), 1)
  const pageSize = Math.min(Math.max(Number(params.pageSize || DEFAULT_PAGE_SIZE), 1), MAX_PAGE_SIZE)
  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize
  }
}

function appendTimeRange(where, params = {}) {
  const startTime = Number(params.startTime || 0)
  const endTime = Number(params.endTime || 0)
  if (startTime && endTime) {
    where.create_time = dbCmd.gte(startTime).and(dbCmd.lt(endTime))
  } else if (startTime) {
    where.create_time = dbCmd.gte(startTime)
  } else if (endTime) {
    where.create_time = dbCmd.lt(endTime)
  }
}

async function getOrders(where, pageOptions) {
  const { page, pageSize, skip } = pageOptions
  try {
    const query = Object.keys(where).length ? collection.where(where) : collection
    const res = await query.orderBy('create_time', 'desc').skip(skip).limit(pageSize).get()
    return { data: res.data, sorted: true }
  } catch (error) {
    const message = error && (error.errMsg || error.message) ? (error.errMsg || error.message) : ''
    if (!/resource exhausted/i.test(message)) throw error
    const query = Object.keys(where).length ? collection.where(where) : collection
    const res = await query.skip(skip).limit(pageSize).get()
    const data = (res.data || []).sort((a, b) => Number(b.create_time || 0) - Number(a.create_time || 0))
    return { data, sorted: false }
  }
}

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
    appendTimeRange(where, params)
    const { page, pageSize, skip } = getPageOptions(params)
    const res = await getOrders(where, { page, pageSize, skip })
    return { errCode: 0, data: res.data, page, pageSize, hasMore: res.data.length === pageSize, sorted: res.sorted }
  },

  async getMerchantOrders(params = {}) {
    const where = {}
    if (params.status) where.status = params.status
    appendTimeRange(where, params)
    const { page, pageSize, skip } = getPageOptions(params)
    const res = await getOrders(where, { page, pageSize, skip })
    return { errCode: 0, data: res.data, page, pageSize, hasMore: res.data.length === pageSize, sorted: res.sorted }
  },

  async debugRead(params = {}) {
    const count = Math.min(Math.max(Number(params.count || 1), 1), 5)
    const res = await collection.limit(count).get()
    return { errCode: 0, count: res.data.length, data: res.data }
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
