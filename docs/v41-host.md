# 4.1 系统桌宠 · DeepSeek Harness 0.3.0-rc.5 隔离验收

## 正式包实测

在 macOS 的 rc.5 隔离实例中，从包含中文与空格的本地路径安装 `local-dsh-theme-phoebe-4.1.0.tgz`。归档 102,030,679 字节，SHA-256 为 `fe0f94692d95e010180dc0ee70f4731b19405722fb164fc3184c5b04b3222a98`。分别将桌面端和 Web 的 708 份已安装文件与安装包逐字节比对，全部一致。[文件比对记录](../output/v41/host/package-check.json)

| 场景 | 观察结果 |
|---|---|
| 开关联动 | [启动后](../output/v41/host/desktop-linked.png)仅有一个系统桌宠子进程和一份私有运行副本。窗口桌宠暂时收起。首次点击到收到原生确认的单次观测为 1.83 秒。[关闭后](../output/v41/host/desktop-off.png)原生进程和副本都归零，原窗口桌宠恢复。[桌面实测数据](../output/v41/host/desktop-link.json) |
| 外观同步 | 从西西手帐切换到[西西像素](../output/v41/host/desktop-changed.png)，再切到[糯糯像素](../output/v41/host/desktop-role.png)。工作台显示的角色和画风均来自原生程序确认后的状态。 |
| 重启恢复 | 让[五人同框](../output/v41/host/desktop-five.png)保持联动，向隔离桌面主进程发送 SIGTERM，观察到子进程与副本归零。再启动同一测试目录的宿主，略过登录，进入工作区后[五人组自动恢复](../output/v41/host/desktop-restored.png)，确认状态与一份副本可见。 |
| 停用与卸载 | 在系统桌宠已开启的状态，从插件管理页停用主题，未留下子进程和副本。重新启用后有一份副本，再从插件管理页[卸载](../output/v41/host/desktop-uninstalled.png)，原生进程和副本归零。[生命周期记录](../output/v41/host/desktop-lifecycle.json)包含计数及重启时工作台确认的状态。宿主会保留插件偏好，永久停用建议先在工坊关闭系统桌宠。 |
| Web 端边界 | [系统桌宠区域](../output/v41/host/web-unsupported.png)不提供启动按钮，调用只读 next 接口得到 [quintet/forbidden](../output/v41/host/web-link.json)。[390 像素窄屏](../output/v41/host/web-390.png)到 1920 像素共四个视口宽度，窗口桌宠可见且每次仅有一个，[无横向溢出](../output/v41/host/web-widths.json)。 |

## 试用包验证

在带中文和空格的测试目录中，用绝对路径安装 4.1.0 内测包。归档 102,031,381 字节，解包 108,439,514 字节。安装到桌面和 Web 后分别对照全部 708 个文件（其中 260 个原生资源），没有差异。[包哈希及文件统计](../output/v41/host/candidate/package-check.json)。

| 测试 | 实测结果 |
|---|---|
| 首次启动与释放 | [桌面记录](../output/v41/host/candidate/desktop-link.json)显示默认关闭。先打开窗口桌宠，再启动系统桌宠。单次点击到首次确认用时约 2.8 秒，系统桌宠子进程和临时目录均为 1，窗口桌宠已收起。关闭系统桌宠后进程与临时目录均归零，原窗口桌宠恢复。该时间是一次实测，不是启动性能承诺。 |
| 工作、搭档与画风 | 在 macOS 隔离 profile 中，使用回环地址的预设流式响应触发真实会话状态。检查系统桌宠确认的[工作中](../output/v41/host/desktop-work.png)、[更换搭档和深色偏好](../output/v41/host/desktop-dark.png)以及[安静陪伴](../output/v41/host/desktop-quiet.png)。另外用本机预设响应触发[未读消息](../output/v41/host/desktop-mail.png)、[失败未读](../output/v41/host/desktop-error.png)、[等待确认](../output/v41/host/desktop-ask.png)，与值班室优先级一致。没有调用外部模型。 |
| 与专注钟同步 | 使用真实的 5 分钟自定义计时，核对签收的[专注中](../output/v41/host/desktop-focus.png)、[暂停](../output/v41/host/desktop-paused.png)、[继续](../output/v41/host/desktop-resume.png)。随即关闭桌宠并提前结束测试计时。 |
| Web | [测试记录](../output/v41/host/candidate/web-link.json)显示浏览器没有启动按钮。借助本机 Web profile 的普通连接发送只读 next 请求，Host 返回 quintet/forbidden。窗口桌宠可用。 |

上述截图只截取 Harness 内部。工作和计时状态以原生程序确认后显示的状态为准，不等于逐像素验证系统顶部悬浮层、原生菜单或其他软件。Windows 原生联动和 Intel Mac 未做实机验收。

## 如何判断本机桌面端

在 macOS Apple Silicon 上使用官方 [0.3.0-rc.5 arm64 桌面包](https://download.deepseek.com/dsh-desk/bin/mac-arm64/stable/deepseek-harness-0.3.0-rc.5-mac-arm64.zip)，核对发布时的 SHA-512 和代码签名。独立桌面版与内置 CLI 启动的 Web 分别使用测试专用的 HOME、DSH_HOME、TMPDIR 和用户数据目录。未读取日常 profile，未登录个人账号。

先在两个临时 profile 中加载仅报告运行环境的诊断插件。采用 [Connection RPC](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.5/packages/client/connection/src/rpc-host.ts) 返回入口类型、IPC 可用性、主体类型及创建该 Peer 的插件名称，不读取认证凭据。诊断插件在验证后已从两个实例卸载。

| 实测环境 | 连接报告本机 | 身份 | 创建 Peer 的插件 | 专用 Host 入口及父进程 IPC |
|---|---|---|---|---|
| 桌面应用 | 是 | owner | host-authentication-desktop | 两者都存在 |
| 本机浏览器 Web | 是 | owner | host-authentication-token | 两者都不存在 |

因此，仅依赖本机地址或 owner 权限不能区分两种环境。系统桌宠要求已认证、仍有效的桌面 owner、桌面启动入口和有效的父进程 IPC 同时成立。认证插件名称来自该版 Cordis 的 Peer 所属作用域。未来宿主若调整服务装载路径或作用域结构，需重新验证该识别方式，未能确认时应保持停用。

## 安装途径

使用桌面包随附的 dsh CLI 安装到预先初始化的测试 profile。按 [rc.5 的安装规则](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.5/packages/boot/plugin-manager/src/install-spec.ts)，应传入宿主可访问的本地绝对路径，支持 `.tgz` 与 `.tar.gz`。插件详情文档与详情图片的默认读取限额分别为 1 MiB 和 5 MiB，此限额不适用于安装归档大小。没有据此推断任意大小的归档均可安装。

## 复测方法

在 macOS 仅连接隔离测试实例。安装 Playwright Core 作为外部开发工具，设置 `QA_PLAYER` 指向其模块目录。测试根下 `desktop/dsh` 与 `web/dsh` 为对应的 DSH_HOME，`desktop/tmp` 与 `web/tmp` 为各自的 TMPDIR；`desktop/application` 与 `chromium` 分别为启用临时 DevToolsActivePort 的专用 Electron 与浏览器数据目录，仅绑定回环地址。跳过账号配置，进入全新的空会话，保持默认展开侧栏。桌面场景将短时启动真实原生伴侣，运行前确认目标实例与程序来源。

```sh
node scripts/qa-v41-host.mjs web "$TEST_ROOT"
node scripts/qa-v41-host.mjs desktop "$TEST_ROOT"
```

[脚本](../scripts/qa-v41-host.mjs)通过主题工坊操作开关，检查启动状态、原生子进程数量、关闭后私有副本清理，以及 Web 端的不可用状态。仅保留汇总结果和隔离应用内的截图。
