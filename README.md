# XiangPu 香烛小程序

这是“香烛 / 佛缘香阁”双端小程序项目的源码备份仓库，包含用户端和商家端两个 uni-app / HBuilderX 微信小程序项目。

当前备份日期：2026-05-01

## 项目目录

- `香烛用户端-new`：用户下单小程序。
- `香烛商家端-new`：商家管理小程序。

实际 HBuilderX 开发目录：

- 用户端：`C:\Users\Administrator\Documents\HBuilderProjects\香烛用户端-new\香烛用户端-new`
- 商家端：`C:\Users\Administrator\Documents\HBuilderProjects\香烛商家端-new\香烛商家端-new`

## 技术栈

- uni-app / Vue 3
- HBuilderX
- 微信小程序
- uniCloud 阿里云服务空间
- 云对象：`products`、`orders`、`shop`
- 数据库集合：`products`、`orders`、`shop_config`

## 当前已实现

用户端：

- 首页店铺展示、公告、分类、精选商品。
- 商品分类页、商品详情页。
- 浮动购物车、购物车页。
- 确认订单页，支持送货上门和到店自取。
- 支持省市区选择、`chooseLocation` 辅助填写地址。
- 下单成功页。
- 我的订单页和独立订单详情页。
- 订单取消、再次购买、联系商家。

商家端：

- 商家登录页。
- 订单管理，支持状态处理、搜索、按日期筛选。
- 商品管理，支持新增、编辑、上下架、精选、分类管理和图片上传。
- 流水统计，支持今日、本月、指定日期筛选和导出 CSV。
- 店铺设置，支持店铺信息、公告、首页图、营业状态和分类管理。
- 数据工具，支持导出数据备份和复制本地操作日志。

## 最近重要修复

2026-05-01 修复了默认配置文件乱码导致的 HBuilderX 编译失败：

- 重写两端 `common/config.js`，恢复 `categories`、`categoryDescriptions`、`fallbackShop`、`fallbackProducts`。
- 默认图片兜底从失效的 Unsplash 外链改为 `/static/logo.png`。
- 同步修复两端 `uniCloud-aliyun/cloudfunctions/shop/index.obj.js` 的默认店铺配置乱码。

详细记录见 [CHANGELOG.md](./CHANGELOG.md)。

## 调试方式

常规前端改动：

1. 在 HBuilderX 停止当前运行。
2. 关闭微信开发者工具当前项目窗口。
3. 重新运行对应项目到微信开发者工具。
4. 微信开发者工具重新编译。
5. 手机扫码预览。

云函数改动：

- 修改 `uniCloud-aliyun/cloudfunctions` 后，才需要重新上传对应云对象。
- 仅修改页面、样式、`common` 工具文件时，通常不用上传云函数。

## 上线前检查

- 确认用户端和商家端 AppID 对应正确。
- 分别配置微信小程序服务器域名：
  - `request` 合法域名
  - `uploadFile` 合法域名
  - `downloadFile` 合法域名
- 在 uniCloud 控制台确认 `orders`、`products` 索引已创建。
- 正式上线前重置曾经暴露过的 uniCloud `ClientSecret`。
- 不要提交真实密钥、访问令牌、`node_modules/`、`unpackage/`、`.hbuilderx/`。

## Git 备份说明

本仓库用于保存源码和重要说明，编译产物不入库。

后续接手时建议先看：

1. `README.md`
2. `CHANGELOG.md`
3. 两端项目的 `common`、`pages`、`uniCloud-aliyun` 目录
