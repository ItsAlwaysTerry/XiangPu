export const categories = [
  { name: '祭祀套餐', icon: '祖', sort: 1, is_enabled: true, description: '礼敬先祖，传递思念，精选传统祭祀组合' },
  { name: '香烛', icon: '香', sort: 2, is_enabled: true, description: '檀香、沉香、斗烛与日常礼佛用品' },
  { name: '纸钱', icon: '纸', sort: 3, is_enabled: true, description: '传统祭祀纸品，按需搭配更省心' },
  { name: '冥币', icon: '钱', sort: 4, is_enabled: true, description: '本地常用冥币礼包，配送到家' },
  { name: '特色手工', icon: '作', sort: 5, is_enabled: true, description: '店内手作供品，少量现货' }
]

export const fallbackShop = {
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
  categories
}

export const fallbackProducts = [
  {
    _id: 'p001',
    name: '老山檀香',
    price: 298,
    image: 'https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=600&q=80',
    detail_images: ['https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=900&q=80'],
    description: '老山檀香线香，温润持久。',
    category: '香烛',
    stock: 99,
    is_on_sale: true,
    is_featured: true,
    featured_sort: 1,
    sort: 1
  },
  {
    _id: 'p002',
    name: '沉香古塔',
    price: 560,
    image: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=600&q=80',
    detail_images: ['https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=900&q=80'],
    description: '手作香塔，适合静室礼佛。',
    category: '香烛',
    stock: 20,
    is_on_sale: false,
    is_featured: false,
    featured_sort: 0,
    sort: 2
  },
  {
    _id: 'p003',
    name: '莲花宣德炉',
    price: 1280,
    image: 'https://images.unsplash.com/photo-1597827727997-8ffea65c7cdd?auto=format&fit=crop&w=600&q=80',
    detail_images: ['https://images.unsplash.com/photo-1597827727997-8ffea65c7cdd?auto=format&fit=crop&w=900&q=80'],
    description: '铜炉雅器，配合篆香使用。',
    category: '祭祀套餐',
    stock: 8,
    is_on_sale: true,
    is_featured: true,
    featured_sort: 2,
    sort: 3
  },
  {
    _id: 'p004',
    name: '秘制沉香油',
    price: 450,
    image: 'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=600&q=80',
    detail_images: ['https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=900&q=80'],
    description: '店内少量调配，香韵沉稳。',
    category: '特色手工',
    stock: 16,
    is_on_sale: true,
    is_featured: true,
    featured_sort: 3,
    sort: 4
  }
]
