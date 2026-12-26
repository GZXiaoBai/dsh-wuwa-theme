# v4.0.0 在 DeepSeek Harness 0.3.0-rc.3 的回归检查

交付时只更新了 README 与插件详情的文字。下方哈希对应宿主实测包，程序与资源和交付版相同。见[文件比对](../output/v4/release-check.json)。

2026 年 12 月 26 日，在 macOS Apple Silicon 上用真实桌面端和本地 Web 页面进行了基础冒烟测试。两个环境都通过安装、角色切换、打开手帐、保存书签、刷新恢复和窗口桌宠互动检查。

测试包为 `local-dsh-theme-phoebe-4.0.0.tgz`，SHA-256 为 `5f4bf71e50a2b294909e6c05719c2b3a4e7480d1b3f8f38fb2b851fc201219a0`。两个环境均通过宿主 CLI 从该安装包独立安装，逐文件核对包内 446 项与实际安装目录内容一致。

## 结果与截图

| 操作 | 桌面版 | Web |
|---|---|---|
| 显示八个快捷选择项，切换西西手帐浅色 | [通过](../output/v4/rc3/desktop-xixi.png) | [通过](../output/v4/rc3/web-xixi.png) |
| 切换五人同框、像素、深色 | [通过](../output/v4/rc3/desktop-quintet.png) | [通过](../output/v4/rc3/web-quintet.png) |
| 打开值班室的观鸟手帐，检查 12 个图鉴格 | [通过](../output/v4/rc3/desktop-journal.png) | [通过](../output/v4/rc3/web-journal.png) |
| 保存测试书签，刷新后仍是五人像素，正面不显示测试内容，翻面能读回 | [通过](../output/v4/rc3/desktop-bookmark.png) | [通过](../output/v4/rc3/web-bookmark.png) |
| 主题工坊启用窗口桌宠，在口袋里依次切换全部五位搭档并选手帐风 | [通过](../output/v4/rc3/desktop-pet-pocket.png) | [通过](../output/v4/rc3/web-pet-pocket.png) |
| 轻点西西触发摸头短句，右键打开口袋再收起桌宠 | [通过](../output/v4/rc3/desktop-pet-pat.png) | [通过](../output/v4/rc3/web-pet-pat.png) |
| 页面记录 | [desktop.json](../output/v4/rc3/desktop.json) | [web.json](../output/v4/rc3/web.json) |

十二张截图均为 1280 × 820。通过批次未记录页面异常或主题资源 HTTP 错误，已挂载的主题角色图片均正常解码，页面无横向溢出。Web 首次自动检查遇到首次使用提示遮挡，待提示出现后收起并复测通过，未改动安装包。

## 环境与边界

使用本机 rc.3 应用的临时副本，分开配置 DSH_HOME、用户主目录和工作区。桌面另用独立 Electron 用户数据目录，Web 在回环地址上启动并用独立 Chrome 上下文验证。明暗通过模拟系统配色偏好切换。无登录、模型调用或真实业务任务。截图中的书签是固定测试文字。

本页只覆盖 rc.3 上的两组代表性外观、手帐基本操作和 DSH 窗口内的桌宠。它不涉及独立桌面搭档。未在这一版本复测所有外观、真实计时结束、PNG 导出、Windows 或模型相关流程。刷新验证指页面重载。
