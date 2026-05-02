# 变更记录

## 2026-05-01 - 优化图片加载和微信按需注入

### 本次改动

- 商家端商品图片上传不再先显示 HBuilderX/微信本地临时图片。
  - 只有上传成功并拿到云端 `fileID` 后，才替换商品图。
  - 上传失败时保留原图，只弹出失败提示。

- 用户端首页 banner 不再先显示 `/static/logo.png`。
  - 首页初始渲染时没有真实首页图就显示稳定背景。
  - 云端返回真实 `hero_image` 后才渲染图片。
  - 如果云端仍是 `/static/logo.png`，首页会把它当作兜底图隐藏。

- 用户端微信小程序启用组件按需注入。
  - 在 `manifest.json` 的 `mp-weixin` 节点加入 `"lazyCodeLoading": "requiredComponents"`。

### 调试步骤

1. HBuilderX 停止当前运行。
2. 关闭微信开发者工具当前项目窗口。
3. 重新运行用户端，检查首页 banner 是否不再闪本地 logo。
4. 重新运行商家端，编辑商品并测试图片上传。
5. 在微信开发者工具检查“启用组件按需注入”提示是否通过。

### 是否需要上传云函数

不需要。本次是前端页面和小程序构建配置改动。

## 2026-05-01 - 修复配置乱码和默认图片兜底

分支：`codex/fix-config-encoding`

草稿 PR：[#1 fix config encoding fallbacks](https://github.com/ItsAlwaysTerry/XiangPu/pull/1)

### 背景

HBuilderX 编译时报错：

```text
[plugin:vite:build-import-analysis] Failed to parse source for import analysis because the content contains invalid JS syntax.
at common/config.js:2:104
```

原因是两端 `common/config.js` 出现编码乱码，字符串被截断，例如 `icon: '绁?`，导致 Vite 无法解析 JS。微信开发者工具因此白屏。

同时，默认首页图和商品图使用了 Unsplash 外链，其中部分链接返回 404，微信开发者工具控制台会显示图片加载失败。

### 本次改动

- 商家端 `common/config.js`
  - 恢复可读中文分类、店铺默认配置和默认商品数据。
  - 保留并补齐 `categories`、`categoryDescriptions`、`fallbackShop`、`fallbackProducts` 导出。
  - 默认图片统一改为 `/static/logo.png`。

- 用户端 `common/config.js`
  - 同步恢复可读中文分类、店铺默认配置和默认商品数据。
  - 保留用户端正在使用的导出名。
  - 默认图片统一改为 `/static/logo.png`。

- 商家端 `uniCloud-aliyun/cloudfunctions/shop/index.obj.js`
  - 修复默认店铺配置和分类的乱码。
  - 默认首页图改为 `/static/logo.png`。

- 用户端 `uniCloud-aliyun/cloudfunctions/shop/index.obj.js`
  - 同步修复默认店铺配置和分类的乱码。
  - 默认首页图改为 `/static/logo.png`。

### 验证记录

已执行并通过：

```text
node --check 香烛商家端-new/common/config.js
node --check 香烛用户端-new/common/config.js
node --check 香烛商家端-new/uniCloud-aliyun/cloudfunctions/shop/index.obj.js
node --check 香烛用户端-new/uniCloud-aliyun/cloudfunctions/shop/index.obj.js
```

此前也检查通过：

- 两端 `pages.json` 可解析。
- 两端 `db_init.json` 可解析。
- 用户端 `products.init_data.json` 可解析。

### 调试步骤

用户需要在本地这样验证：

1. 停止 HBuilderX 当前运行。
2. 关闭微信开发者工具当前项目窗口。
3. 重新运行 `香烛用户端-new` 到微信开发者工具。
4. 首页能打开后，再重新运行 `香烛商家端-new`。
5. 检查控制台是否不再出现 `common/config.js` 解析失败和 Unsplash 404。

### 是否需要上传云函数

为了解决前端编译失败，不需要上传云函数。

如果希望云端 `shop` 对象的默认配置也变成这次修复后的中文配置，需要上传两端对应的 `shop` 云对象。

注意：如果云数据库 `shop_config` 已经存在旧记录，上传云函数不会覆盖已有数据库记录。需要在商家端店铺设置重新保存，或在数据库里手动更新对应字段。
