<p align="center">
  <img src="docs/preview.webp" width="620" alt="菲比、糯糯、小爱和娅娅的手帐与像素工作照">
</p>

<h1 align="center">鸣潮四重奏 · 四人值班室</h1>

<p align="center">给 DeepSeek Harness 换上《鸣潮》同人主题，和四位搭档一起写代码。</p>

<p align="center">
  <a href="https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/download/v3.0.0/local-dsh-theme-phoebe-3.0.0.tgz"><strong>下载 v3.0.0 安装包</strong></a>　·　
  <a href="docs/v3-upgrade.md">安装与升级</a>　·　
  <a href="docs/v3-gallery.md">实机画廊</a>　·　
  <a href="docs/v3-manual.md">使用手册</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="output/v3/screens/room-quartet-pixel-dark.png">
  <img src="output/v3/dashboard.png" alt="四人值班室的会话队列、专注钟和近七天记录" width="100%">
</picture>

## 从左侧栏进入值班室

有三个会话同时在跑，哪个在等你回答？打开值班室，待交互的会话会排在最前面。按工作区或标题筛选，点一行就能回到原会话。

| 搭档 | 值班内容 |
|---|---|
| 菲比啾比 | 关注运行中的任务，连续观察满 10 分钟显示时长 |
| 弗糯糯 | 标出失败且未读的会话，方便回去查看报错 |
| 小爱 · 爱弥斯 | 区分待确认和普通未读，合并同批提醒 |
| 娅娅 · 达妮娅 | 记录专注时间，展示近七天进度，生成可保存的纪念卡 |

| 专注钟 | 提示词工具箱 |
|:---:|:---:|
| [![专注钟和纪念卡](output/v3/clock.png)](output/v3/clock.png) | [![从输入框插入模板](output/v3/toolbox.png)](output/v3/toolbox.png) |
| 15、25、50 分钟或自定义时长。专注时收起闲聊，完成后再决定是否休息。 | 16 个可编辑模板，也能自己写。插到光标或选区末尾，保留草稿，支持撤销。 |

## 选一位搭档，或者让大家一起上班

| 手绘贴纸 · 四人工作室 | 像素冒险 · 星夜排练厅 |
|:---:|:---:|
| [![手帐浅色首页](output/v3/screens/quartet-sticker-light.png)](output/v3/screens/quartet-sticker-light.png) | [![像素深色首页](output/v3/screens/quartet-pixel-dark.png)](output/v3/screens/quartet-pixel-dark.png) |

[24 套首页总览](output/v3/overview.png) · [24 套值班室总览](output/v3/room-overview.png) · [按角色查看大图](docs/v3-gallery.md)

- **主题工坊**　固定角色、每日轮换或从收藏中随机值班。调整强调色、纹理和装饰浓度，保存最多 8 套搭配，支持 JSON 导入导出。
- **星海纪念册**　224 张形象可直接使用。收藏喜欢的表情，设为首页或保存到本机。另有 20 枚纪念章可收集。
- **四人接话**　高浓度模式下点左下角角色读下一句。128 句预制对白会随本地时间和工作状态变化，不消耗模型额度。

<details>
<summary>展开查看本版新增的 64 张工作表情和 4 组双画风合照</summary>

![工作日常和四人合照](output/v3/workday.png)

</details>

## 安装和更新

1. 下载 [`local-dsh-theme-phoebe-3.0.0.tgz`](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/download/v3.0.0/local-dsh-theme-phoebe-3.0.0.tgz)，**保留压缩格式**。已安装 v1.x 或 v2 的用户请先看[升级指南](docs/v3-upgrade.md)，保留原有配置。
2. 在 Harness 打开「插件」，点击「添加插件」旁的下拉箭头，选择「安装第三方插件」。粘贴下载文件的完整路径，安装并启用。
3. 打开「值班室 → 主题工坊」切换角色和画风。初次安装默认菲比手帐，明暗跟随 Harness。只想换肤时，可在插件详情页关闭值班室入口和其他功能。

已在 macOS 的 DeepSeek Harness 0.3.0-rc.3 桌面版与 Web 验证。首次安装可能需要联网获取依赖。插件默认静音，仅提示待交互和失败未读，不自动发送消息或代为审批。会话标题与状态只在内存中处理，个人模板、收藏和专注记录保存在当前客户端本地，可分类清除。

[版本说明](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/tag/v3.0.0) · [SHA-256 校验文件](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/download/v3.0.0/SHA256SUMS.txt) · [验收报告](docs/v3-report.md)

## 从源码构建

使用 Node.js 22 和 npm，克隆后在仓库根目录执行以下命令。

```sh
npm ci
npm run release
```

压缩包输出在 `dist/`。开发时可单独执行 `npm run build` 和 `npm test`。默认构建使用随仓库发布的 WebP 成品，生成带内容哈希的本地资源。原始美术大图和视频工程不参与构建。

## 说明与致谢

在 macOS 的 DeepSeek Harness 0.3.0-rc.3 桌面版与 Web 环境验证。聊天截图使用本地模拟回复。第三方插件以本机权限运行，安装前请确认来源。

角色原作《鸣潮》归库洛游戏及相应权利人所有。本项目是非官方同人作品，与库洛游戏及 DeepSeek 官方无隶属关系。角色表情含 AI 辅助绘制。形象参考包括 [Phoebe Chubby](https://github.com/Genius-Society/phoebe_chubby)、[弗糯糯表情介绍](https://www.taptap.cn/moment/874368206309951610)、[小爱桌宠](https://github.com/Doya16/dsh-aemeath)和[达妮娅图鉴](https://wiki.biligame.com/wutheringwaves/角色/达妮娅)。角色及美术素材的权利分别归相应权利人所有。
