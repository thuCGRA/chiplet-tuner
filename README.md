# Chiplet Tuner · 芯粒调优控制台

`@local/chiplet-tuner` 是 DeepSeek Harness（DSH）Web GUI 插件。在左侧芯片图标打开控制台，可以检查环境、管理 ZigZag、启动或续跑调优任务，查看目标曲线、每轮探针、最优硬件、多组对比和 SQLite 设计台账。Agent 工具 `chiplet_tuner` 使用同一套服务。

**本仓库只包含插件。** 调优工程 `cube_v4`、Compass、数据集、Python 环境、LLM 凭证和历史实验均需另备。只查看已有结果不必启动 ZigZag 或发起实验。

## 安装

1. 将仓库克隆或解压到长期保留的目录。插件以 Windows 上的 DSH Web GUI 为目标，使用 DSH 提供的模块加载器和 React，无需在仓库中运行 `npm install` 或构建前端。
2. 在 DSH 的 **Plugins → Add plugin** 选择包含 `package.json` 和 `cordis.patch.yml` 的仓库根目录。按安装提示操作，刷新 Web GUI，点击侧边栏芯片图标。
3. 在 **设置** 中填入下表的本机路径，保存后切到 **运行 → 环境体检**。路径均由 **DSH Host 所在机器** 解析，不是访问页面的浏览器所在机器。

| 设置 | 填写内容 |
| --- | --- |
| 项目根目录 | 包含 `main.py`、`chiplet_tuner/`、`Compass/` 的 `cube_v4` 绝对路径，不是插件目录。首次默认 `$HOME\experiments\cube_v4`。 |
| 项目 Python | 独立虚拟环境中 `python.exe` 的绝对路径。首次默认 `$HOME\.venvs\chiplet-tuner\Scripts\python.exe`。 |
| LLM 配置与 profile | 使用真实模型时填写本机配置文件路径及对应 profile。相对路径以项目根目录为基准。`key.example.json` 和 `example-profile` 只是默认名称，不附带密钥。 |

`$HOME` 表示 Host 用户的主目录；手动输入时请用展开后的绝对路径。已有设置优先于默认值。配置独立于 Git 仓库，详见[使用说明](docs/DETAIL.md)。

## 先验证，再运行

- **仅查看结果**：在“结果”页选择项目 `runs/` 下已有的实验。若没有历史数据，列表为空是正常的。台账查询还需要可用的项目 Python 和 `design_ledger.sqlite`。
- **运行仿真**：准备好 `Compass/build/compass.exe`、`Compass/zigzag_call/zigzag_call.py` 和项目依赖。确认本机端口 `127.0.0.1:18888` 的 ZigZag 服务可用。先用新的输出目录做小规模验证，不要并发跑多组。Mock LLM 只替代模型调用，仍会启动实际仿真。
- **权限**：Host 可执行本地程序并写入项目目录。只连接可信的本地 DSH 和工程，不要公开暴露控制接口。请将真实密钥放在仓库外；提交前检查 `git diff --cached`。

## 源码导航

| 路径 | 职责 |
| --- | --- |
| [index.js](index.js)、[client.js](client.js) | Host 注册、GUI 面板与图表 |
| [src/](src/) | 配置、环境检查、任务队列、结果读取、HTTP 路由、Agent 工具 |
| [scripts/ledger.py](scripts/ledger.py) | 使用 Python 标准库只读查询设计台账 |
| [locale/](locale/)、[icon.svg](icon.svg) | 中英文元信息与图标 |
| [使用说明](docs/DETAIL.md)、[架构说明](docs/ARCHITECTURE.md) | 运行预设、依赖、数据流与故障排查 |

本地静态检查示例（PowerShell，在仓库根目录执行，需 Node.js 和 Python）：

```powershell
node --check index.js
node --check client.js
Get-ChildItem src -Filter *.js | ForEach-Object { node --check $_.FullName }
python -X utf8 scripts/ledger.py --help
```
