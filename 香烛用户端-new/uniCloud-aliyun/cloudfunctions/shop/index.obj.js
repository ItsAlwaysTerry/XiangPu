const db = uniCloud.database()
const collection = db.collection('shop_config')
const DEFAULT_ID = 'default'

const defaultConfig = {
  _id: DEFAULT_ID,
  shop_name: '墨香阁',
  notice: '本店提供同城配送，货到付款，1-2 天内送达。',
  business_hours: '08:00 - 20:00',
  is_open: true,
  center_lat: 30.27415,
  center_lng: 120.15515,
  delivery_radius_km: 10,
  contact_phone: '138-0000-1234',
  hero_kicker: 'TRADITIONAL CRAFT',
  hero_title: '禅意静谧 · 纯手工天然檀香',
  hero_image: 'https://images.unsplash.com/photo-1597827727997-8ffea65c7cdd?auto=format&fit=crop&w=1200&q=80',
  categories: [
    { name: '祭祀套餐', icon: '祖', sort: 1, is_enabled: true, description: '礼敬先祖，传递思念，精选传统祭祀组合' },
    { name: '香烛', icon: '香', sort: 2, is_enabled: true, description: '檀香、沉香、斗烛与日常礼佛用品' },
    { name: '纸钱', icon: '纸', sort: 3, is_enabled: true, description: '传统祭祀纸品，按需搭配更省心' },
    { name: '冥币', icon: '钱', sort: 4, is_enabled: true, description: '本地常用冥币礼包，配送到家' },
    { name: '特色手工', icon: '作', sort: 5, is_enabled: true, description: '店内手作供品，少量现货' }
  ],
  create_time: Date.now(),
  update_time: Date.now()
}

function pickConfigFields(data) {
  const fields = {}
  ;[
    'shop_name',
    'notice',
    'business_hours',
    'is_open',
    'center_lat',
    'center_lng',
    'delivery_radius_km',
    'contact_phone',
    'hero_kicker',
    'hero_title',
    'hero_image',
    'categories'
  ].forEach((key) => {
    if (data[key] !== undefined) fields[key] = data[key]
  })
  if (fields.center_lat !== undefined) fields.center_lat = Number(fields.center_lat)
  if (fields.center_lng !== undefined) fields.center_lng = Number(fields.center_lng)
  if (fields.delivery_radius_km !== undefined) fields.delivery_radius_km = Number(fields.delivery_radius_km)
  if (fields.categories !== undefined && !Array.isArray(fields.categories)) fields.categories = defaultConfig.categories
  return fields
}

module.exports = {
  async getConfig() {
    const res = await collection.doc(DEFAULT_ID).get()
    if (res.data && res.data.length) {
      return { errCode: 0, data: { ...defaultConfig, ...res.data[0] } }
    }
    return { errCode: 0, data: defaultConfig }
  },

  async updateConfig(params = {}) {
    const fields = pickConfigFields(params)
    fields.update_time = Date.now()
    const current = await collection.doc(DEFAULT_ID).get()
    if (current.data && current.data.length) {
      await collection.doc(DEFAULT_ID).update(fields)
    } else {
      await collection.add({ ...defaultConfig, ...fields, _id: DEFAULT_ID })
    }
    return { errCode: 0, data: { ...defaultConfig, ...fields } }
  }
}
