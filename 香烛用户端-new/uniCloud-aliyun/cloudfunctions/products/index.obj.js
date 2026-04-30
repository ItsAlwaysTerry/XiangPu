const db = uniCloud.database()
const dbCmd = db.command
const collection = db.collection('products')

function pickProductFields(data) {
  const fields = {}
  ;[
    'name',
    'price',
    'image',
    'description',
    'category',
    'stock',
    'is_on_sale',
    'detail_images',
    'is_featured',
    'featured_sort',
    'sort'
  ].forEach((key) => {
    if (data[key] !== undefined) fields[key] = data[key]
  })
  if (fields.price !== undefined) fields.price = Number(fields.price)
  if (fields.stock !== undefined) fields.stock = Number(fields.stock)
  if (fields.featured_sort !== undefined) fields.featured_sort = Number(fields.featured_sort)
  if (fields.sort !== undefined) fields.sort = Number(fields.sort)
  if (fields.detail_images !== undefined && !Array.isArray(fields.detail_images)) fields.detail_images = []
  return fields
}

module.exports = {
  async getList(params = {}) {
    const where = {}
    if (params.is_on_sale !== undefined) where.is_on_sale = params.is_on_sale
    if (params.category) where.category = params.category
    const res = await collection.where(where).orderBy('sort', 'asc').orderBy('create_time', 'desc').get()
    return { errCode: 0, data: res.data }
  },

  async getDetail(params = {}) {
    if (!params.id) return { errCode: 'PARAM_ERROR', errMsg: '缺少商品 id' }
    const res = await collection.doc(params.id).get()
    return { errCode: 0, data: res.data[0] || null }
  },

  async save(params = {}) {
    const now = Date.now()
    const fields = pickProductFields(params)
    if (!fields.name) return { errCode: 'PARAM_ERROR', errMsg: '商品名称不能为空' }
    if (params.id || params._id) {
      const id = params.id || params._id
      fields.update_time = now
      await collection.doc(id).update(fields)
      return { errCode: 0, data: { _id: id, ...fields } }
    }
    fields.create_time = now
    fields.update_time = now
    if (fields.is_on_sale === undefined) fields.is_on_sale = true
    const res = await collection.add(fields)
    return { errCode: 0, data: { _id: res.id, ...fields } }
  },

  async remove(params = {}) {
    if (!params.id) return { errCode: 'PARAM_ERROR', errMsg: '缺少商品 id' }
    await collection.doc(params.id).remove()
    return { errCode: 0 }
  },

  async toggleSale(params = {}) {
    if (!params.id) return { errCode: 'PARAM_ERROR', errMsg: '缺少商品 id' }
    await collection.doc(params.id).update({
      is_on_sale: Boolean(params.is_on_sale),
      update_time: Date.now()
    })
    return { errCode: 0 }
  }
}
