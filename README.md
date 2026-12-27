<h1 align="center">鸣潮五重奏 · 系统桌宠</h1>

<p align="center">DeepSeek Harness 主题插件 v4.1.1　·　<strong>已适配 DSH v0.4.0-rc.1</strong>　·　macOS / Windows x64</p>

<p align="center">
  <a href="https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/download/v4.1.1/local-dsh-theme-phoebe-4.1.1.tgz"><strong>下载 v4.1.1 一体化插件（97.3 MiB）</strong></a>　·　
  <a href="https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/tag/v4.1.1">版本说明</a>　·　
  <a href="docs/v411.md">兼容性验收</a>　·　
  <a href="docs/v41-guide.md">安装与升级</a>　·　
  <a href="docs/v41-gallery.md">联动实机图</a>
</p>

[![鸣潮五重奏 v4.1.1 系统桌宠联动示意，使用工坊实机界面与随包角色素材排版](output/v411/cover.webp)](docs/v411.md)

**切到编辑器写代码，桌面上的搭档也能告诉你 DSH 在忙什么。** 任务在跑，菲比敲起键盘。遇到需要你确认的操作，小爱会提醒你。右键桌宠就能切换 DSH 搭档、画风，或暂停当前专注。

## 安装与升级

**升级 DSH 后遇到「插件不兼容」？** v4.1.1 修复了旧版在 DSH v0.4.0-rc.1 上被拒绝安装的问题，并适配了新版会话状态服务。直接安装新版即可，无需开启版本豁免。

1. [下载 `local-dsh-theme-phoebe-4.1.1.tgz`](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/download/v4.1.1/local-dsh-theme-phoebe-4.1.1.tgz)。在本机 DeepSeek Harness 桌面版打开「插件 → 添加插件 → 安装第三方插件」，选择原始 `.tgz`，保留压缩格式。
2. 进入 **值班室 → 主题工坊 → 开启系统桌宠**。首次开启会校验并启动对应系统的随包程序。看到「已联动」后就可以切到其他软件。
3. 选西西独自陪伴，或让三人、四人、五人同时出现。每位都能单独拖动。下次启动 DSH 会沿用开关，退出 DSH 时联动桌宠也会退出。

从 v3 或 v4 升级时，请先退出旧的独立桌宠，保留原配置和客户端数据。沿用原包名 `@local/dsh-theme-phoebe`。新版无需另装桌宠、手动导入 JSON 或单独安装 .NET。首次安装插件依赖可能需要联网。[升级与找回说明](docs/v41-guide.md)

## 实时联动，双向操作

| 从 DSH 到桌面 | 从桌面回到 DSH |
|---|---|
| 切换角色、手帐或像素，桌宠同步换装。每日轮换也会跟随 | 右键角色，或打开菜单栏、托盘菜单，切换 DSH 搭档与画风 |
| 切换明暗、角色大小或安静陪伴，桌面同步更新 | 可以为桌宠单独选择尺寸，也能找回位置、切换置顶和鼠标穿透 |
| 专注、暂停、继续和休息使用同一轮计时 | 从桌宠暂停或继续当前计时，打开值班室、专注钟或观鸟手帐 |
| 开启系统桌宠后，窗口桌宠自动收起 | 关闭联动会恢复原先的窗口桌宠设置 |

### 五位搭档怎样接班

![手绘和像素状态示意，菲比工作、糯糯提示异常、小爱提醒确认与未读、娅娅陪伴专注](output/v41/states.webp)

单人模式由当前角色回应所有状态。五人组里，菲比跟进任务，糯糯关注失败未读，小爱报信，娅娅陪伴计时，西西负责观鸟手帐。多个会话同时有动静时，按 **待确认 → 失败未读 → 运行中 → 普通未读** 的顺序显示一个最重要的状态。

桌宠只接收外观、状态与计时数据。它不读取聊天正文、文件路径、屏幕或书签，不代替你审批或发送消息。需要安静时可关闭对白，保留表情。

### 实机看变化

| 西西 · 手绘贴纸 | 同一角色切换到像素 |
|:---:|:---:|
| [![西西手帐已联动](output/v411/final/desktop-linked.png)](output/v411/final/desktop-linked.png) | [![西西像素已联动](output/v411/final/desktop-changed.png)](output/v411/final/desktop-changed.png) |
| **切换搭档 · 糯糯像素** | **关闭系统桌宠 · 恢复窗口桌宠** |
| [![糯糯像素已联动](output/v411/final/desktop-role.png)](output/v411/final/desktop-role.png) | [![窗口桌宠恢复](output/v411/final/desktop-off.png)](output/v411/final/desktop-off.png) |

以上为 macOS 上 DSH v0.4.0-rc.1 的主题工坊实拍。状态行在原生程序确认后更新。页首封面和角色状态图是使用随包素材制作的示意图。[查看工作、提醒和专注状态对照](docs/v41-gallery.md)

## 兼容性

| 使用环境 | 支持范围 |
|---|---|
| macOS 13+ · Apple Silicon / Intel | Universal 组件。Apple Silicon 已完成 DSH v0.4.0-rc.1 实机联动验证。Intel 已检查架构，未实机验证。组件采用本地签名，未经 Apple 公证 |
| Windows 10 / 11 x64 | 内置自包含运行时。构建和通信协议已验证，程序未签名，Windows 原生窗口、托盘和鼠标行为尚待实机验证 |
| Web | 继续使用窗口内桌宠。浏览器不能启动宿主机器上的系统桌宠 |

保留 DSH v0.3.0-rc.3 起的 0.3 系列兼容路径。下载后请核对 [SHA-256 校验和](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/download/v4.1.1/SHA256SUMS.txt)。遇到系统安全策略拦截时可使用窗口桌宠。[本次验收](docs/v411.md) · [v4.1.0 历史记录](docs/v41-host.md)

## 值班室、主题与收藏

| 西西 · 橘子晴空 | 五人组 · 像素冒险 |
|:---:|:---:|
| ![西西](output/v4/screens/xixi-sticker-light.png) | ![五人像素](output/v4/screens/quintet-pixel-dark.png) |

- 在值班室筛选会话、返回原对话。窗口桌宠支持摸头、长按拥抱、拖动、喂食和亲密度。
- 每完成一轮 DSH 专注，西西收下一张插画，首批 12 个题材集齐前不重复。所有照片共用一条明日书签，导出图片只含正面。
- 32 套外观、290 张角色形象、24 张观鸟插画、24 枚纪念章、200 句对白、20 个提示词模板和 8 套个人搭配。

[主题画廊（v4.0）](docs/v4-gallery.md) · [工作台功能手册（v4.0）](docs/v4-manual.md) · [美术来源](docs/v4-art.md)

## 从源码构建

GitHub 自动生成的 Source code 供开发使用，未包含 `native-runtime`。正常安装只需上方的 `.tgz`。从源码构建双平台组件，需要 Node.js 22、npm、macOS、Xcode Command Line Tools 和 .NET 10 SDK。

```sh
npm ci
npm run native:build
npm run release
```

也可以在校验本项目发布的插件包后，复用其中的 `package/native-runtime` 目录。将它放在项目根目录下的 `native-runtime/`，再执行 `npm ci` 和 `npm run release`。预打包检查将核对两个平台的组件。输出位于 `dist/`。

[联动协议](pet/protocol.md) · [macOS 原生端](pet/macos/README.md) · [Windows 原生端](pet/windows/README.md) · [联动预览生成脚本](scripts/preview-v41.mjs)

## 说明与致谢

角色原作《鸣潮》归库洛游戏及相应权利人所有。本项目是非官方同人作品，与库洛游戏及 DeepSeek 官方无隶属关系。角色表情含 AI 辅助绘制。形象参考包括 [Phoebe Chubby](https://github.com/Genius-Society/phoebe_chubby)、[弗糯糯表情介绍](https://www.taptap.cn/moment/874368206309951610)、[小爱桌宠](https://github.com/Doya16/dsh-aemeath)和[达妮娅图鉴](https://wiki.biligame.com/wutheringwaves/角色/达妮娅)。角色及美术素材的权利分别归相应权利人所有。
