# Chiplet Tuner 控制台

把 `experiments/cube_v4` 的 `chiplet_tuner` 工程收进一个侧边栏页面：环境体检、启动 zigzag、跑单组/五组实验、看实时进度、看逐轮目标曲线与探针明细、对比多个 run、浏览设计台账。

## 在哪

安装后点击左侧边栏的芯片图标。点开是主区域的全宽页面，不绑定会话。页面语言跟随 DSH 的 General → Language。

## 页面

- **运行**：环境体检、ZigZag 启停；四个预设（冒烟 2 轮 / 单组 / 五组对照 / 续跑）；参数表单；当前任务卡（阶段、轮次、探针、当前最优、耗时、实时日志、队列、停止）。
- **结果**：左侧 run 列表，右侧指标卡、目标曲线（按轮次或仿真次数，log 轴，历史最优阶梯线，±1.81% 噪声带）、逐轮表、探针明细、最优硬件芯粒网格、阶段耗时、盆地覆盖、产物路径、运行日志、轴菜单。
- **对比**：选 2–8 个 run，按绝对 objective 或相对各自基线叠加曲线，并给出汇总表。
- **台账**：查询 `design_ledger.sqlite`（模式 list/stats/design），支持 objective 区间、轮次、工具、只看失败；点一行看完整硬件与指标。
- **设置**：项目根、项目 Python、默认 LLM 配置/profile/temperature、页面轮询间隔。保存在 `$DSH_HOME/chiplet-tuner/settings.json`，不改项目代码。

## 运行预设

| 预设 | 行为 |
|---|---|
| 冒烟 | `--iterations 2 --strategy-tools none`，可 Mock LLM，先确认链路 |
| 单组 | 自定义 workload / dataset / compute-scale / 工具 / 初始芯片类型 / 轮数 / 输出目录 |
| 五组 | 固定 `mixed / sharegpt / 512 / balanced`，顺序 baseline→tool1→tool2→tool3→mixed；已完成组跳过，中断组自动续跑；10 轮用 `runs/r10_*`，其他轮数用 `runs/gui5_i<N>_*`。注意：`runs/r10_*` 已存在时会全部跳过；要重跑请填输出前缀（如 `r10b`）或改用非 10 轮 |
| 续跑 | 选一个已有 `langgraph_checkpoints.sqlite` 的 run，加 `--resume` |

同一时刻只允许一个实验任务。停止会终止当前仿真进程树；ZigZag 是单实例服务，默认只停止插件自己启动的实例。不要对来源不明的进程使用强制停止。

## Agent 工具

`chiplet_tuner` 与页面共用同一套 Host 服务，动作：

`status`、`list_runs`、`get_run`、`get_round`、`start_run`、`stop_run`、`check_env`、`start_zigzag`、`stop_zigzag`、`compare`、`ledger`、`settings`。

真实跑批会占用机器数分钟到数小时，工具描述要求仅在用户明确要求时调用 `start_run`；`stop_run` / `stop_zigzag` 可随时用。

## 数据与边界

- 只读 `runs/` 下的产物；运行写入 `runs/<run>` 和 `runs/.chiplet-tuner/`（job 状态、zigzag 日志）。
- 页面路由在 `/chiplet-tuner/api/*`，Host 提供 `connection.requestRejection` 时使用该检查。插件没有独立登录机制，不应对外开放端口。
- 以当前 Host 用户身份启动本地进程，不受会话文件沙箱限制；只应在可信的本地 DSH 实例中使用。
- 当前实现面向 Web GUI；Desktop 的 `file://` 渲染不走这条本地 HTTP 路由。

## 依赖与配置

环境体检会检查：项目根、`main.py`、项目 Python、`numpy`、`langgraph`、`langgraph-checkpoint-sqlite`、`openai`（核心）；`optuna`（tool3/mixed）、`onnx` 与 `zigzag`（ZigZag 服务）、`sentence-transformers`（可选）。缺少核心依赖时启动会被拦下，并在页面顶部给出安装提示。

优先复用调优工程已有的独立环境，或按工程要求安装指定版本。不要往 DSH 自带 Python 里安装项目依赖，更新时可能被覆盖。以下是 Windows PowerShell 示例，不是锁定的依赖版本：

```powershell
$venv = Join-Path $HOME '.venvs\chiplet-tuner'
python -m venv $venv
$py = Join-Path $venv 'Scripts\python.exe'
& $py -m pip install openai langgraph langgraph-checkpoint-sqlite numpy optuna onnx zigzag-dse
# 需要预训练 embedding 时再装：
# & $py -m pip install sentence-transformers
```

**已知坑**：`zigzag-dse` 依赖的 `multiprocessing_on_dill` 有时会从缓存装到一个只有 `__init__.py` 的残包，表现为
`ImportError: cannot import name 'context' from partially initialized module 'multiprocessing_on_dill'`。
修复：强制重装完整 wheel，或从 pip cache 里的完整 `multiprocessing_on_dill-3.5.0a4-py3-none-any.whl` 重装：

```powershell
& $py -m pip install --force-reinstall --no-deps multiprocessing_on_dill==3.5.0a4
```

在 PowerShell 中运行 `$py` 查看完整路径，将它填入插件“设置”的 Python 路径，再点“环境体检”。若只查看已有实验，不需要实际启动仿真。

## 已知限制

- 进度靠轮询（默认 2.5s），不是 SSE；日志显示尾部 60 行，完整日志在 `runs/<run>.run.log`。
- 台账查询通过项目 Python 调 `scripts/ledger.py`，单次约 0.3–1s。
- 五组参数由 `src/jobs.js` 生成，不需要执行外部跑批脚本；要改 workload/dataset 用单组预设。
- 历史日志可能是 UTF-16LE（PowerShell `Tee-Object` 写出），读取时会自动识别。
- 图上的 ±1.81% 是固定参考带，不是统计置信区间；判断小幅改进应对相同配置做重复测量。
