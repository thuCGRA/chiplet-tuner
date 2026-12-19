# Chiplet Tuner · 插件架构

插件由 DSH 加载，不是独立的 Web 服务。图中左侧是仓库内的模块，右侧的 `cube_v4` 是用户在设置中指定的外部工程。

```text
DSH Web GUI
  client.js ── /chiplet-tuner/api/* ── src/routes.js ─┐
DSH Agent                                             ├─ src/service.js (TunerService)
  chiplet_tuner ────────────────────── src/tool.js ───┘       │
         ┌────────────────────────────────────────────────────┤
         ├─ src/config.js   设置文件与外部工程路径              │
         ├─ src/env.js      Python、依赖、二进制与端口检查      │
         ├─ src/jobs.js ────────────────────────► cube_v4/main.py、ZigZag
         └─ src/runs.js ── scripts/ledger.py ───► cube_v4/runs/ 下的产物与台账
```

## 加载与配置

- `package.json` 声明 Host、Client、插件补丁和展示资源。`cordis.patch.yml` 注册 `@local/chiplet-tuner`。改变包名时，需同步检查补丁与 `client.js` 的加载器 ID。
- `index.js` 创建 `TunerService`，注册 Host 路由和工具，并在卸载时释放资源。`client.js` 通过 DSH 模块加载器拿到 React，注册侧边栏入口与主面板。
- `src/config.js` 从 `$DSH_HOME/chiplet-tuner/settings.json` 加载本机设置。未设置 `DSH_HOME` 时使用用户主目录下的 `.dsh`。设置文件不随插件分发，保存时使用临时文件再重命名。
- `projectRoot` 指向外部工程；`pythonPath` 指向项目解释器。两者都是 Host 绝对路径。保存时不要写入密钥，LLM 配置字段只填配置文件路径。

## 任务生命周期

1. 页面请求 `GET /chiplet-tuner/api/bootstrap` 获取设置、环境、ZigZag 与任务状态。环境检查有短时缓存。设置页可修改项目路径，运行或停止任务期间不可改路径。
2. 用户请求运行时，`POST /chiplet-tuner/api/jobs` 交给 `JobManager`。单组接收自定义参数，五组由 `src/jobs.js` 生成串行队列。检查输出目录、模拟器与服务后，使用项目 Python 启动 `main.py`。
3. Compass 仿真由外部工程执行。ZigZag 脚本为 `Compass/zigzag_call/zigzag_call.py`，使用本机 `127.0.0.1:18888`；模拟器路径为 `Compass/build/compass.exe`。
4. 页面轮询 `/status`（默认间隔 2.5 秒），显示任务进度、队列与日志尾部。停止任务与停止 ZigZag 是不同操作。
5. `runs/.chiplet-tuner/job.json` 记录插件任务状态，并非调优检查点。Host 重启后，旧的运行中任务可能标为 `interrupted`；先核查进程与日志，再决定是否从调优检查点续跑，避免重复执行。

## 结果读取

以下路径相对于外部工程的 `runs/<run>/`。结果页和 Agent 通过相同的 `RunStore` 读取，不需要再次仿真。

| 产物 | 用途 |
| --- | --- |
| `tuning_summary.json`、`tuning_metrics.json` | 总体指标、按轮次或仿真次数绘制的目标曲线 |
| `best_hardware.json` | 最优设计、每片计算单元与缓冲、拓扑与系统参数 |
| `iter_*/round_summary.json`、`iter_*/search_report.json` | 工具、探针、复用、轮次结果与搜索细节 |
| `design_ledger.sqlite` | `scripts/ledger.py` 经项目 Python 以只读模式查询，返回 JSON；支持 `list`、`stats`、`design` |
| `langgraph_checkpoints.sqlite` | 外部调优工程续跑所需检查点，不等同于结果汇总 |

运行日志位于项目的 `runs/<run>.run.log`，ZigZag 日志位于 `runs/.chiplet-tuner/zigzag.log`。日志和台账可能包含内部路径及实验信息，不要作为插件资源提交。

## 权限边界

页面与 Agent 都可以触发 Host 子进程。路由在 DSH 提供浏览器鉴权接口时调用该接口，不自行建立用户体系。请仅在可信的本地 DSH 环境中使用。安装、配置与首次验证见 [README](../README.md)；各预设与依赖说明见[使用说明](DETAIL.md)。
