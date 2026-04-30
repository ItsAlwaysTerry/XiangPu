export async function chooseAndUploadImage(folder = 'images', options = {}) {
  const chooseRes = await new Promise((resolve, reject) => {
    uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: resolve,
      fail: reject
    })
  })
  const tempFilePath = chooseRes.tempFilePaths && chooseRes.tempFilePaths[0]
  if (!tempFilePath) return ''
  if (typeof options.onPreview === 'function') options.onPreview(tempFilePath)
  try {
    const extMatch = tempFilePath.match(/\.[a-zA-Z0-9]+$/)
    const ext = extMatch ? extMatch[0] : '.jpg'
    const uploadRes = await uniCloud.uploadFile({
      filePath: tempFilePath,
      cloudPath: `${folder}/${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`
    })
    return uploadRes.fileID || tempFilePath
  } catch (error) {
    const message = error && (error.errMsg || error.message)
      ? (error.errMsg || error.message)
      : '请检查 uniCloud 云空间是否已关联并开通云存储'
    const isDomainError = /domain list|合法域名|url not in domain/i.test(message)
    const guide = isDomainError
      ? '微信小程序拦截了上传域名。请到微信公众平台 -> 开发管理 -> 开发设置 -> 服务器域名，把 uniCloud 服务空间总览里的 uploadFile 域名加入 uploadFile 合法域名。'
      : '请检查 uniCloud 云空间是否已关联、云存储是否开通、云函数是否已上传部署。'
    uni.showModal({
      title: '图片上传失败',
      content: `${message}\n\n${guide}\n\n当前图片只作为本地预览，不能保存为正式商品图。`,
      showCancel: false
    })
    return ''
  }
}
