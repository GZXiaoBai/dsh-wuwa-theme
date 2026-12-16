# 鸣潮四重奏 · 菲比啾比 v2.0

[**下载 v2.0.0 安装包**](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/download/v2.0.0/local-dsh-theme-phoebe-2.0.0.tgz) · [版本发布页](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/latest)

![娅娅、糯糯、菲比和小爱 · 四人工作室](output/v2/quartet-sticker-light.png)

为 DeepSeek Harness 制作的同人主题。支持菲比、糯糯、小爱和娅娅四个单人角色，另有经典三人同框、四人同框。每种模式都有手帐和像素两套画风，支持浅色、深色和跟随系统，共 24 种外观。项目保留 v1.1 的包名和设置命名空间。

[24 套实机预览](output/v2/overview.png) · [表情与合照](output/v2/album.png) · [配置中心](output/v2/settings.png) · [验收记录](docs/v2-report.md)

## 安装与升级

1. 在 [Releases](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/latest) 的 Assets 中下载 `local-dsh-theme-phoebe-2.0.0.tgz`，无需下载源码。保留压缩包格式，放在稳定的本地目录中。
2. 从 v1.x 升级，请先在「插件」里卸载原来的「菲比啾比」，再用同一 profile 安装新包。若提示重启，先完全退出再打开。不要同时启用两个版本，也无需手动改 YAML。
3. 点击「插件 → 添加插件右侧下拉菜单 → 安装第三方插件」，在输入框粘贴压缩包完整路径，点击「安装」和「立即启用」。首次安装可能需要联网获取 Schemastery 依赖。
4. 在「已安装插件 → 鸣潮四重奏 · 菲比啾比」设置。桌面版与 Web 各自保存。旧版的画风、浓度、菲比表情、大头背景及状态表情会在原设置仍存在时继承。首次加载默认菲比手帐、高浓度。
5. 要回到 Harness 原貌，停用或卸载本插件。不同改色插件可能覆盖相同的主题变量，建议单独使用。

已将 dsh 加入 PATH 且已将压缩包放在当前目录的 dist 子目录时，也可执行目标 profile 对应的一条命令。执行 desktop 命令前先打开应用一次，再完全退出。

```sh
dsh plugin --profile desktop add "$PWD/dist/local-dsh-theme-phoebe-2.0.0.tgz"
dsh plugin --profile web add "$PWD/dist/local-dsh-theme-phoebe-2.0.0.tgz"
```

## 切换与陪伴

| 模式 | 日间 / 夜间 | 工作特色 |
|---|---|---|
| 菲比啾比 | 海风温和 / 拉古那之夜 | 蓝金手帐与键帽，经典大头形象 |
| 弗糯糯 | 绯红花园 / 夜幕圆舞曲 | 雾绿与酒红，乐谱、红宝石和花瓣 |
| 小爱 · 爱弥斯 | 粉色星航 / 银河回响 | 粉蓝星轨、信号和飞翼 |
| 娅娅 · 达妮娅 | 月光剧场 / 暗星假面 | 浅紫幕布、月牙和小熊 |
| 三人同框 | 今天一起上班 / 深夜加班组 | 菲比敲代码、糯糯查错、小爱提醒 |
| 四人同框 | 四人工作室 / 星夜排练厅 | 娅娅加入，负责看文档与幕间陪伴 |

- 展开侧栏后，通过底部头像切换角色，在「手绘贴纸」和「PIXEL」间切换。明暗在「设置 → 通用设置 → 外观」里调整。
- 展开插件页图鉴，单人各选 17 个形象之一，合照各选日常、认真工作、摸鱼、深夜加班之一。六种模式独立记忆选择，两套画风共用。关闭大头背景后恢复原生标题旁的小图标。
- 高浓度下点击左下角表情读下一句。三人或四人模式会轮流接话，涉及时间的台词按本地小时显示。标准模式收起陪伴区，清爽模式隐藏整块快速切换，仍可在插件页操作。
- 状态表情只消费 Harness 的会话状态和公开界面标记。待确认优先于运行，运行优先于上次未读，未读不等于成功。完成流程和工具错误分别显示。手动标记未读也会出现信封。没有角色发消息或修改会话。
- 大头背景、状态表情、陪伴文案和界面微交互可单独关闭。系统减少动态效果优先。「恢复默认」一次性重置本插件配置，不改原生偏好。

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

![角色图鉴](output/v2/album.png)
