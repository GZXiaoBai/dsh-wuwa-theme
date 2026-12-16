# 安装和升级到 3.0.0

从 [v3.0.0 发布页](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/tag/v3.0.0) 下载 [local-dsh-theme-phoebe-3.0.0.tgz](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/download/v3.0.0/local-dsh-theme-phoebe-3.0.0.tgz)，保留压缩格式。GitHub 自动生成的 Source code 压缩包供开发使用，无法直接安装。可用 [SHA-256 校验文件](https://github.com/GZXiaoBai/dsh-wuwa-theme/releases/download/v3.0.0/SHA256SUMS.txt) 核对下载。

## 安装

1. 使用 DeepSeek Harness 0.3.0-rc.3。安装前记录当前角色、表情、画风和开关，保留旧安装包。桌面和 Web 是两个不同的配置环境。
2. 首次安装直接进入下一步。已有「菲比啾比」或「鸣潮四重奏」时，在同一环境的「插件」页先移除旧包，按宿主提示重启。保留已有用户配置和客户端数据，不要删除整个 profile。
3. 打开「插件 → 添加插件旁的下拉菜单 → 安装第三方插件」，粘贴完整路径，安装并启用。第三方插件以本机权限运行，请核对来源。首次安装依赖可能需要联网，运行期的图片和所有模板均随包提供。
4. 在「已安装插件」确认版本 3.0.0，展开左侧栏进入「值班室」。已有设置存续时，v1.1 保留画风、浓度、首页表情、大头背景和状态表情。v2 继续保留六种出场选择的各自表情、当前角色、陪伴文案和微交互等共 13 项。新安装默认菲比、手绘、高浓度、固定值班和仅重要提醒。
5. 如仅想使用主题，在插件配置里关闭值班室入口和提示词工具箱，按需关闭集章与提醒。计时中须先结束这一轮，才能关闭时钟和入口。

## 命令行安装

安装了 dsh 命令、已初始化对应 profile，且已将安装包放在下载目录时，可以在完全退出对应实例后执行下列二选一的命令。

```sh
dsh plugin --profile desktop add "$HOME/Downloads/local-dsh-theme-phoebe-3.0.0.tgz"
dsh plugin --profile web add "$HOME/Downloads/local-dsh-theme-phoebe-3.0.0.tgz"
```

## 回退和清理

- 只需恢复界面时，停用插件即可。若要彻底删除工作记录，先打开「本机数据」逐类清除，再卸载。卸载不会主动清空 IndexedDB。
- 旧版不认识新增的工作照。在退回 v2 前先把单人角色换回标准形象、合照换回日常，再移除 v3 并按相同步骤装回旧包。回退前建议导出 v3 外观，旧版安装后请核对偏好。
- 切换机器、浏览器、协议或端口后，本机记录可能不可见。外观 JSON 仅迁移外观，不含专注记录、个人提示词或收藏。
- 没有值班室入口时，先看是否装在当前 profile，插件和「值班室入口」是否都已开启。若新装后某一页暂时未载入，请点重试，必要时重启对应客户端。
