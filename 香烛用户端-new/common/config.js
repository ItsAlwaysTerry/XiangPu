export const ALL_PRODUCTS_CATEGORY_NAME = '所有商品'

export const categories = [
  { name: '祭祀套装', icon: '祭', sort: 1, is_enabled: true, description: '礼敬先祖，传递思念，精选传统祭祀组合' },
  { name: '香烛', icon: '香', sort: 2, is_enabled: true, description: '檀香、沉香、斗烛与日常礼佛用品' },
  { name: '纸钱', icon: '纸', sort: 3, is_enabled: true, description: '传统祭祀纸品，按需搭配更省心' },
  { name: '冥币', icon: '钱', sort: 4, is_enabled: true, description: '本地常用冥币礼包，配送到家' },
  { name: '特色手工', icon: '手', sort: 5, is_enabled: true, description: '店内手作供品，少量现货' }
]

export const categoryDescriptions = categories.reduce((map, category) => {
  map[category.name] = category.description
  return map
}, {})

export const fallbackShop = {
  shop_name: '佛缘香阁',
  notice: '本店提供同城配送，货到付款，1-2 天内送达。',
  business_hours: '08:00 - 20:00',
  is_open: true,
  center_lat: 30.27415,
  center_lng: 120.15515,
  delivery_radius_km: 10,
  contact_phone: '138-0000-1234',
  hero_kicker: 'TRADITIONAL CRAFT',
  hero_title: '禅意静雅 · 纯手工天然檀香',
  hero_image: '/static/logo.png',
  categories
}

export const fallbackProducts = [
  {
    _id: 'p001',
    name: '老山檀香盘香',
    price: 68,
    image: '/static/logo.png',
    detail_images: ['/static/logo.png'],
    description: '天然老山檀香，清雅沉稳，单盘约 4 小时。',
    category: '香烛',
    stock: 99,
    is_on_sale: true,
    is_featured: true,
    featured_sort: 1,
    sort: 1
  },
  {
    _id: 'p002',
    name: '手作烫金斗烛',
    price: 45,
    image: '/static/logo.png',
    detail_images: ['/static/logo.png'],
    description: '红烛一对，烫金纹样，适合祭祀与礼佛。',
    category: '香烛',
    stock: 80,
    is_on_sale: true,
    is_featured: true,
    featured_sort: 2,
    sort: 2
  },
  {
    _id: 'p003',
    name: '祈福祭祀大礼包',
    price: 199,
    image: '/static/logo.png',
    detail_images: ['/static/logo.png'],
    description: '包含檀香、金纸、红烛和常用纸品，一站式备齐。',
    category: '祭祀套装',
    stock: 36,
    is_on_sale: true,
    is_featured: true,
    featured_sort: 3,
    sort: 3
  },
  {
    _id: 'p004',
    name: '纯手工篆香粉',
    price: 88,
    image: '/static/logo.png',
    detail_images: ['/static/logo.png'],
    description: '细腻香粉 50g，可用于篆香、静心与礼佛。',
    category: '特色手工',
    stock: 30,
    is_on_sale: true,
    is_featured: false,
    featured_sort: 0,
    sort: 4
  },
  {
    _id: 'p005',
    name: '金箔元宝纸',
    price: 28,
    image: '/static/logo.png',
    detail_images: ['/static/logo.png'],
    description: '本地常用祭祀纸品，整包销售。',
    category: '纸钱',
    stock: 120,
    is_on_sale: true,
    is_featured: false,
    featured_sort: 0,
    sort: 5
  },
  {
    _id: 'p006',
    name: '平安冥币礼包',
    price: 36,
    image: '/static/logo.png',
    detail_images: ['/static/logo.png'],
    description: '多面额组合，适合清明、中元与日常祭拜。',
    category: '冥币',
    stock: 90,
    is_on_sale: true,
    is_featured: false,
    featured_sort: 0,
    sort: 6
  }
]
