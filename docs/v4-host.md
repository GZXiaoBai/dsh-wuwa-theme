# 0.3.0-rc.5 隔离验收记录

交付时只更新了 README 与插件详情的文字。下方哈希对应宿主实测包，程序与资源和交付版相同。见[文件比对](../output/v4/release-check.json)。

环境为 macOS Apple Silicon。使用 DeepSeek 官方 [Mac arm64 稳定通道](https://download.deepseek.com/dsh-desk/feeds/mac-arm64/stable-mac.yml) 中的 [0.3.0-rc.5 桌面包](https://download.deepseek.com/dsh-desk/bin/mac-arm64/stable/deepseek-harness-0.3.0-rc.5-mac-arm64.zip)，下载后核验稳定通道 SHA-512 和 macOS 代码签名。随包 CLI 报告 `0.3.0-rc.5`。桌面运行独立 Electron 会话，Web 用随包 CLI 的 web profile 在回环地址运行，以独立 Chromium 用户目录访问。桌面和 Web 分开设置测试用户目录与 `DSH_HOME`。未登录个人账号。

## 实测安装包与窗口桌宠

实测包 `local-dsh-theme-phoebe-4.0.0.tgz` 的 SHA-256 为 `5f4bf71e50a2b294909e6c05719c2b3a4e7480d1b3f8f38fb2b851fc201219a0`。对照归档中的 446 份文件，包含 10 份脚本，桌面和 Web 两个安装目录[全量逐字节核对](../output/v4/host/package-check.json)均无差异。

[桌面交互记录](../output/v4/host/desktop-pet.json)和 [Web 交互记录](../output/v4/host/web-pet.json)来自 rc.5。两端均从未显示桌宠的状态进入主题工坊，启用后回到新会话。以下检查使用 [窗口桌宠测试脚本](../scripts/qa-v4-pet.mjs)对实际界面执行。这里的桌宠只在 Harness 窗口内运行。

- [轻点摸头](../output/v4/host/desktop-pet.png)后编辑器保留焦点，长按约 670 毫秒只产生 1 像素浮动，松手触发不同的回应。
- 拖至窗口中心、贴左侧、方向键微调均可改变位置。拖到 1280 × 820 窗口两角时，对话气泡左右最小余量为 8 像素。
- [右键口袋](../output/v4/host/desktop-pet-menu.png)切换五位搭档和两种画风，尝试喂食、[召集合照](../output/v4/host/web-pet-party.png)、小憩、唤醒与收起。两端收起后桌宠根节点均为 0。
- Web 端逐个检查 390 × 600、390 × 844、768 × 670、1024 × 768、1920 × 1080、1280 × 550、1280 × 820，找回位置后所有尺寸均能从发送按钮中心命中原按钮。另核对[窄窗口袋](../output/v4/host/web-pet-mobile.png)边界与桌宠专用外观 JSON，只有 `character`、`style` 和 `size` 三个字段。

## 前置回归包与对照证据

- 加桌宠前的回归包 `local-dsh-theme-phoebe-4.0.0.tgz` 的 SHA-256 为 `dd116c2c8fcf9e634c4c06c864da27a8385a849efb29850a7a6b8685df8fbda6`。桌面、Web 各自安装后与归档内 445 个文件进行[逐字节比较](../output/v4/host/prepet-package-check.json)，均无差异。使用随包 CLI 的 `plugin --profile <名称> add <绝对路径>` 安装并切换版本。
- [未安装主题的桌面](../output/v4/host/native-desktop.png)与 [Web](../output/v4/host/native-web.png) 对比 [v3 桌面](../output/v4/host/v3-desktop.png)与 [v3 Web](../output/v4/host/v3-web.png)。均使用临时目录及测试工作区。
- [画廊测试脚本](../scripts/qa-v4-gallery.mjs)连接指定测试实例，使用实际侧栏按钮切换搭档和风格，用浏览器的颜色偏好模拟切换明暗。检查对应图片真实解码、所选搭档及画风、主图边界和页面横向溢出。矩阵用于发现加载和布局问题，不能代替逐像素或人工视觉判断。

## 桌宠加入前的操作记录

| 情景 | 实机结果 |
|---|---|
| 旧版迁移 | 桌面 v3 选四人像素，加入一枚表情收藏、保存 8 套个人搭配，开始 5 分钟自定义专注。在计时中升级到开发候选，观察到[计时恢复](../output/v4/host/v4-migrated.png)和[一次结算](../output/v4/host/v4-v3-settled.png)。能应用旧搭配。 |
| 回退 | 在[本机数据](../output/v4/host/migration-before-rollback.png)确认处于旧版支持的固定四人组且已结束专注。备份后[回到 v3](../output/v4/host/migration-rollback-v3.png)，原统计、收藏和搭配可见。随后[装回 v4](../output/v4/host/migration-reinstalled.png)，旧搭配和统计仍在，相片、书签及新增章重新可见。 |
| Web 计时与书签 | 候选版启动 5 分钟西西专注，先在两标签页编辑同一书签，旧稿收到[冲突提示](../output/v4/host/v4-stale.png)。切换安装包并重启 Web 服务后，回归包恢复原截止时间。两个同源页面同时到点，均显示[累计 5 分钟、一次专注、一张相片](../output/v4/host/final-clock.png)。[原书签](../output/v4/host/final-bookmark.png)保留，成功导出[相片正面](../output/v4/host/final-export.png)。 |
| 冷启动模拟 | 在新的 rc.5 Web profile 里先开启手帐，启动 5 分钟专注，再从主题工坊关闭手帐。卸载页面后，用浏览器模拟时钟跨过截止时间，重新载入宿主。实际界面显示[专注 1 次、照片 0 张](../output/v4/host/simulated-cold-start.png)，没有违背关闭偏好。 |
| 提示词撤销 | 在已有文字后插入「西西 → 观察现象」。回归包确认焦点自动回到原编辑器，未再点击编辑器，按一次 ⌘Z [恢复原文](../output/v4/host/final-undo.png)。未自动发送。 |
| 命令工具与搜索 | Web v3 和 v4 回归包用本机 OpenAI 兼容测试流返回预设调用，宿主实际执行无副作用的 Bash 示例。省略描述时[正常完成](../output/v4/host/final-tool.png)，[退出码 1](../output/v4/host/final-error.png)显示失败，2 秒任务设为 380 毫秒超时后出现[转后台的原始提示](../output/v4/host/final-promotion.png)。原生会话轮次已结束与命令退出状态分开显示。另检查了[停止按钮](../output/v4/host/final-stop.png)仍为方形，及[搜索选中态](../output/v4/host/final-search.png)。 |
| 跨版本清除 | Web 以旧四人组配置回退到 v3，使用[旧版清除本次测试专注](../output/v4/host/v3-clear-synthetic.png)。装回 v4 后[旧卡片未再出现](../output/v4/host/reinstalled-clock.png)，[相片与书签均保留](../output/v4/host/reinstalled-data.png)。 |
| 视口、字号与减少动态效果 | 在 Web 模拟系统减少动态效果，390×844、768×800、1920×1080 和 1280×550 分别切换七个功能页，[28 组检查](../output/v4/host/widths.json)均无横向溢出。另检查[390 像素五人合照](../output/v4/host/mobile.png)、[窄屏手帐](../output/v4/host/layout-390-book.png)、[大屏手帐](../output/v4/host/layout-1920-book.png)和[宿主 19 px 对话](../output/v4/host/large-chat.png)。 |
| 拦截外网 | 测试页设置非回环 HTTP(S) 请求拦截规则、禁用浏览器缓存后刷新。该段没有非本机请求。西西图鉴 25 张图和手帐相片成功加载，侧栏角色的动画为 none、过渡为 0 秒。[检查数值](../output/v4/host/offline.json)与[图鉴截图](../output/v4/host/offline-album.png)。此项未模拟断开本机服务，也不覆盖首次联网安装。 |
| 插件生命周期 | 桌面与 Web 在官方插件页停用、重新启用后，主题样式及陪伴区数量依次为 0 和 1。随后通过插件页卸载，确认[桌面](../output/v4/host/uninstall-desktop.png)与 [Web](../output/v4/host/uninstall-web.png)均移除主题属性、样式、值班室入口、工具箱与陪伴区。 |

## 画廊复核

- 正式桌宠安装包已重跑 [rc.5 桌面矩阵](../output/v4/host/v4-desktop-matrix.json) 和 [Web 矩阵](../output/v4/host/v4-web-matrix.json)，128 个画面均通过图片解码与布局断言。查看[桌面截图](../output/v4/screens/)及 [Web 截图](../output/v4/host/screens-web/)。拍摄期间采用默认的收起桌宠状态。
- 加桌宠前，桌面和 Web 分别切换 8 组角色、2 种画风、2 种明暗，共 32 套首页与 32 套值班室。两个实例共核对 128 个画面，[桌面矩阵](../output/v4/host/prepet-v4-desktop-matrix.json)和 [Web 矩阵](../output/v4/host/prepet-v4-web-matrix.json)均未触发脚本断言。
- 复跑时仅连接测试目录中的专用实例。运行前准备已安装本插件的独立 `DSH_HOME`，使用固定轮值、展开侧栏、退出专注并回到新会话。以 `<测试根>/desktop/application` 作为 Electron 用户目录，以 `<测试根>/chromium` 作为单独的 Chromium profile，各自仅在本机开启临时开发者调试端口。将测试根下的 `desktop/dsh` 和 `web/dsh` 分别配置为对应的 `DSH_HOME`。
- 测试环境需要独立安装 Playwright Core。设置 `QA_PLAYER` 指向其模块目录，执行 `node scripts/qa-v4-gallery.mjs desktop <测试根>`。Web 复测时把 `desktop` 改为 `web`。复测桌宠时把文件名换为 `qa-v4-pet.mjs`，先关闭测试实例中的桌宠。仅在空白测试实例中运行，这些步骤会实际修改测试实例的当前角色和画风。

## 边界

聊天服务采用单机预设响应，无真实付费模型调用。运行中的命令、会话、登录跳过、插件加载均由实际 Harness 处理。未使用 Windows 实机或 PowerShell，未替用户审批，未覆盖全部业务应用和系统休眠。桌面安装包的 macOS 日志有临时目录的 sandbox extension 告警，但本次流程里未观察到它阻止主题图片和客户端脚本加载。
