window.__ModuleLoader__.load({
  id: '@local/chiplet-tuner',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback } = React

    // ---------------------------------------------------------------------
    // Copy
    // ---------------------------------------------------------------------
    const DICT = {
      zh: {
        'nav.label': '芯粒调优',
        'app.title': 'Chiplet Tuner 控制台',
        'app.subtitle': 'cube_v4 实验工作台',
        'tabs.run': '运行',
        'tabs.results': '结果',
        'tabs.compare': '对比',
        'tabs.ledger': '台账',
        'tabs.settings': '设置',
        'common.refresh': '刷新',
        'common.check': '环境体检',
        'common.save': '保存',
        'common.saving': '保存中…',
        'common.cancel': '取消',
        'common.close': '关闭',
        'common.loading': '加载中…',
        'common.retry': '重试',
        'common.none': '无',
        'common.all': '全部',
        'common.unknown': '未知',
        'common.yes': '是',
        'common.no': '否',
        'common.rounds': '轮',
        'common.copy': '复制',
        'common.copied': '已复制',
        'common.search': '搜索',
        'common.reset': '重置',
        'common.details': '详情',
        'common.collapse': '收起',
        'common.expand': '展开',
        'common.advanced': '高级参数',
        'header.envOk': '环境就绪',
        'header.envWarn': '环境有提醒',
        'header.envFail': '环境缺项',
        'header.zigzagOnline': 'ZigZag 在线',
        'header.zigzagOffline': 'ZigZag 离线',
        'header.zigzagExternal': 'ZigZag 外部进程',
        'header.jobRunning': '实验运行中',
        'header.jobIdle': '空闲',
        'header.project': '项目',
        'run.title': '运行实验',
        'run.subtitle': '选一个预设，或者自己配一组参数；同一时刻只允许一个实验。',
        'run.preset': '预设',
        'run.preset.smoke.title': '冒烟测试',
        'run.preset.smoke.desc': '2 轮、单设计、Mock LLM，先确认链路能跑通。',
        'run.preset.single.title': '单组实验',
        'run.preset.single.desc': '自定义 workload / 工具 / 轮数，最常用。',
        'run.preset.five.title': '五组对照',
        'run.preset.five.desc': 'base / tool1 / tool2 / tool3 / mixed 串行跑，完成自动跳过。',
        'run.preset.resume.title': '续跑',
        'run.preset.resume.desc': '从已有 checkpoint 继续一个中断的 run。',
        'run.form.iterations': '轮数',
        'run.form.workload': 'workload',
        'run.form.dataset': 'dataset',
        'run.form.computeScale': 'compute-scale',
        'run.form.tools': '策略工具',
        'run.form.initialType': '初始芯片类型',
        'run.form.simulator': '评估器',
        'run.form.outputDir': '输出目录',
        'run.form.mockLlm': 'Mock LLM（不调用真实模型）',
        'run.form.resume': '从 checkpoint 续跑',
        'run.form.evaluationTimeout': '单次仿真超时（秒）',
        'run.form.llmConfig': 'LLM 配置',
        'run.form.llmProfile': 'LLM profile',
        'run.form.llmTemperature': 'LLM temperature',
        'run.form.order': '五组顺序',
        'run.form.outputPrefix': '输出前缀',
        'run.form.outputDirHint': '留空自动生成 runs/gui_*',
        'run.form.evaluationTimeoutHint': '默认 1800 秒',
        'run.form.outputPrefixHint': '留空 = 10 轮用 r10_*，其他轮数用 gui5_i*_*',
        'run.form.resumeHint': '选择已有 checkpoint 的 run',
        'run.resumeMissing': '先选择一个已有 checkpoint 的 run，再点启动。',
        'run.start': '启动实验',
        'run.starting': '正在启动…',
        'run.stop': '停止实验',
        'run.stopping': '正在停止…',
        'run.confirmStop': '确认停止当前实验？会结束当前仿真进程树。',
        'run.zigzagStart': '启动 ZigZag',
        'run.zigzagStop': '停止 ZigZag',
        'run.zigzagForce': '强制停止外部 ZigZag',
        'run.zigzagExternal': 'ZigZag 由外部启动，插件只能查看。',
        'run.job': '当前任务',
        'run.noJob': '还没有启动过实验。',
        'run.currentArm': '当前组',
        'run.phase': '阶段',
        'run.rounds': '轮次',
        'run.probes': '探针',
        'run.best': '当前最优',
        'run.elapsed': '已耗时',
        'run.log': '实时日志',
        'run.logEmpty': '暂无日志。',
        'run.arms': '任务队列',
        'run.skipped': '已完成，跳过',
        'run.interrupted': '上次会话中断，进程可能仍在运行。',
        'phase.baseline': '基线评估',
        'phase.prepare_iteration': '准备下一轮',
        'phase.model_level_agent': '模型级分析',
        'phase.layer_level_agent': '层间诊断',
        'phase.decision_agent': '决策层选工具',
        'phase.solution_generation_agent': '生成候选',
        'phase.write_trace': '写轨迹',
        'phase.repair_duplicate': '修复重复',
        'phase.build_transition': '构建转移',
        'phase.evaluate': '仿真评估',
        'phase.select': '选择冠军',
        'phase.commit': '提交台账',
        'phase.finalize': '收尾',
        'phase.idle': '空闲',
        'phase.interrupted': '已中断',
        'status.completed': '已完成',
        'status.running': '运行中',
        'status.partial': '未完成',
        'status.stopped': '已停止',
        'status.failed': '失败',
        'status.skipped': '跳过',
        'status.pending': '等待',
        'status.unknown': '未知',
        'results.title': '结果',
        'results.search': '搜索 run',
        'results.empty': '还没有可显示的 run。',
        'results.select': '从左侧选一个 run 查看详情。',
        'results.kpi.best': '最优 objective',
        'results.kpi.baseline': '基线 objective',
        'results.kpi.gain': '相对基线',
        'results.kpi.simulations': '仿真次数',
        'results.kpi.rounds': '完成轮次',
        'results.kpi.termination': '终止原因',
        'results.chart': '目标曲线',
        'results.byRound': '按轮次',
        'results.bySim': '按仿真次数',
        'results.noise': '±1.81% 噪声带',
        'results.champion': '本轮冠军',
        'results.bestSoFar': '历史最优',
        'results.baselineLine': '基线',
        'results.roundsTable': '逐轮指标',
        'results.bestHardware': '最优硬件',
        'results.timing': '阶段耗时',
        'results.basin': '盆地覆盖',
        'results.log': '运行日志',
        'results.axisMenu': '轴菜单',
        'results.files': '产物',
        'results.noRound': '选一轮查看探针明细。',
        'results.reload': '重新读取',
        'results.probesCount': '本轮探针',
        'results.decision': '决策层',
        'results.bottlenecks': '瓶颈候选层',
        'results.hardware': '该探针硬件',
        'results.applied': '应用的变化',
        'results.expectation': '期望',
        'results.rejected': '排除',
        'results.tokens': 'tokens',
        'table.iteration': '轮',
        'table.tool': '工具',
        'table.probes': '探针',
        'table.reused': '复用',
        'table.objective': 'objective',
        'table.best': '历史最优',
        'table.change': '相对上轮最优',
        'table.newBest': '新纪录',
        'table.tokens': 'tokens',
        'table.llmSeconds': 'LLM 秒',
        'table.wallSeconds': '墙钟秒',
        'table.termination': '终止',
        'table.applied': '应用变化',
        'probe.label': '探针',
        'probe.move': '移动',
        'probe.axis': '轴',
        'probe.direction': '方向',
        'probe.improvement': '改进',
        'probe.accepted': '接受',
        'probe.error': '错误',
        'probe.hardware': '硬件',
        'probe.fingerprint': '指纹',
        'probe.parent': '父探针',
        'hardware.chip': '芯粒',
        'hardware.type': '类型',
        'hardware.computeUnits': 'CU',
        'hardware.buffer': 'BUF',
        'hardware.macs': 'macs',
        'hardware.dram': 'dram_bw',
        'hardware.nop': 'nop_bw',
        'hardware.microBatch': 'micro_batch',
        'hardware.tensorParall': 'tensor_parall',
        'hardware.numChips': '芯粒数',
        'hardware.layout': '排布',
        'compare.title': '多组对比',
        'compare.hint': '选 2–8 个 run，按轮次或仿真次数叠加目标曲线。',
        'compare.normalized': '相对各自基线',
        'compare.absolute': '绝对 objective',
        'compare.generate': '生成对比',
        'compare.summary': '汇总',
        'compare.chart': '对比曲线',
        'compare.empty': '先选至少两个 run。',
        'compare.name': 'run',
        'compare.baseline': '基线',
        'compare.best': '最优',
        'compare.gain': '相对基线',
        'compare.simulations': '仿真次数',
        'compare.rounds': '轮次',
        'compare.termination': '终止',
        'ledger.title': '设计台账',
        'ledger.run': 'run',
        'ledger.mode': '模式',
        'ledger.list': '列表',
        'ledger.stats': '统计',
        'ledger.limit': '条数',
        'ledger.order': '排序',
        'ledger.iteration': '轮次',
        'ledger.tool': '工具',
        'ledger.min': '最小 objective',
        'ledger.max': '最大 objective',
        'ledger.errorsOnly': '只看失败',
        'ledger.query': '查询',
        'ledger.statistics': '统计',
        'ledger.total': '总设计',
        'ledger.scored': '有分数',
        'ledger.crashed': '失败',
        'ledger.hetero': '异构设计',
        'ledger.designs': '设计',
        'ledger.bestRows': '最好的设计',
        'ledger.empty': '没有匹配的设计。',
        'ledger.missing': 'design_ledger.sqlite 不存在',
        'ledger.selectedDesign': '选中设计',
        'ledger.metrics': '指标',
        'ledger.detail': 'detail',
        'ledger.fingerprint': '指纹',
        'ledger.configHash': 'config hash',
        'settings.title': '设置',
        'settings.projectRoot': '项目根目录',
        'settings.pythonPath': 'Python 路径',
        'settings.llmConfig': '默认 LLM 配置',
        'settings.llmProfile': '默认 LLM profile',
        'settings.llmTemperature': '默认 temperature',
        'settings.pollMs': '页面轮询间隔（毫秒）',
        'settings.save': '保存设置',
        'settings.saved': '设置已保存',
        'settings.hint': '这里保存到 DSH_HOME 的插件数据文件；不会修改项目代码。',
        'settings.projectRootHint': 'cube_v4 的绝对路径',
        'settings.pythonPathHint': '项目使用的 python.exe',
        'settings.jobActive': '实验运行中不能改路径设置。',
        'settings.paths': '派生路径',
        'settings.settingsFile': '设置文件',
        'toast.started': '实验已启动',
        'toast.stopped': '停止请求已发送',
        'toast.saved': '设置已保存',
        'toast.envChecked': '环境体检已更新',
        'toast.zigzagStarted': 'ZigZag 已启动',
        'toast.zigzagStopped': 'ZigZag 已停止',
        'toast.copied': '已复制',
        'error.loadFailed': '读取失败',
        'error.startFailed': '启动失败',
        'error.stopFailed': '停止失败',
        'error.zigzagFailed': 'ZigZag 操作失败',
        'error.saveFailed': '保存失败',
        'error.ledgerFailed': '台账查询失败',
      },
      en: {
        'nav.label': 'Chiplet Tuner',
        'app.title': 'Chiplet Tuner console',
        'app.subtitle': 'cube_v4 experiment workbench',
        'tabs.run': 'Run',
        'tabs.results': 'Results',
        'tabs.compare': 'Compare',
        'tabs.ledger': 'Ledger',
        'tabs.settings': 'Settings',
        'common.refresh': 'Refresh',
        'common.check': 'Check environment',
        'common.save': 'Save',
        'common.saving': 'Saving…',
        'common.cancel': 'Cancel',
        'common.close': 'Close',
        'common.loading': 'Loading…',
        'common.retry': 'Retry',
        'common.none': 'none',
        'common.all': 'all',
        'common.unknown': 'unknown',
        'common.yes': 'yes',
        'common.no': 'no',
        'common.rounds': 'rounds',
        'common.copy': 'Copy',
        'common.copied': 'Copied',
        'common.search': 'Search',
        'common.reset': 'Reset',
        'common.details': 'Details',
        'common.collapse': 'Collapse',
        'common.expand': 'Expand',
        'common.advanced': 'Advanced',
        'header.envOk': 'Environment ready',
        'header.envWarn': 'Environment warnings',
        'header.envFail': 'Environment missing',
        'header.zigzagOnline': 'ZigZag online',
        'header.zigzagOffline': 'ZigZag offline',
        'header.zigzagExternal': 'ZigZag external',
        'header.jobRunning': 'Experiment running',
        'header.jobIdle': 'Idle',
        'header.project': 'Project',
        'run.title': 'Run an experiment',
        'run.subtitle': 'Pick a preset or configure one run; only one experiment runs at a time.',
        'run.preset': 'Presets',
        'run.preset.smoke.title': 'Smoke test',
        'run.preset.smoke.desc': '2 rounds, single design, mock LLM; verifies the pipeline quickly.',
        'run.preset.single.title': 'Single run',
        'run.preset.single.desc': 'Custom workload, tools, and rounds; the usual choice.',
        'run.preset.five.title': 'Five-arm comparison',
        'run.preset.five.desc': 'base / tool1 / tool2 / tool3 / mixed in sequence; finished arms are skipped.',
        'run.preset.resume.title': 'Resume',
        'run.preset.resume.desc': 'Continue an interrupted run from its checkpoint.',
        'run.form.iterations': 'Rounds',
        'run.form.workload': 'workload',
        'run.form.dataset': 'dataset',
        'run.form.computeScale': 'compute-scale',
        'run.form.tools': 'Strategy tools',
        'run.form.initialType': 'Initial chiplet type',
        'run.form.simulator': 'Evaluator',
        'run.form.outputDir': 'Output directory',
        'run.form.mockLlm': 'Mock LLM (no real model calls)',
        'run.form.resume': 'Resume from checkpoint',
        'run.form.evaluationTimeout': 'Per-evaluation timeout (s)',
        'run.form.llmConfig': 'LLM config',
        'run.form.llmProfile': 'LLM profile',
        'run.form.llmTemperature': 'LLM temperature',
        'run.form.order': 'Five-arm order',
        'run.form.outputPrefix': 'Output prefix',
        'run.form.outputDirHint': 'Leave blank to generate runs/gui_*',
        'run.form.evaluationTimeoutHint': 'Default 1800 s',
        'run.form.outputPrefixHint': 'Blank: r10_* for 10 rounds, gui5_i*_* otherwise',
        'run.form.resumeHint': 'Choose a run with a checkpoint',
        'run.resumeMissing': 'Choose a run with a checkpoint before starting.',
        'run.start': 'Start experiment',
        'run.starting': 'Starting…',
        'run.stop': 'Stop experiment',
        'run.stopping': 'Stopping…',
        'run.confirmStop': 'Stop the current experiment? Its process tree will be terminated.',
        'run.zigzagStart': 'Start ZigZag',
        'run.zigzagStop': 'Stop ZigZag',
        'run.zigzagForce': 'Force-stop external ZigZag',
        'run.zigzagExternal': 'ZigZag was started outside this plugin; the plugin can only observe it.',
        'run.job': 'Current job',
        'run.noJob': 'No experiment has been started yet.',
        'run.currentArm': 'Current arm',
        'run.phase': 'Phase',
        'run.rounds': 'Rounds',
        'run.probes': 'Probes',
        'run.best': 'Current best',
        'run.elapsed': 'Elapsed',
        'run.log': 'Live log',
        'run.logEmpty': 'No log yet.',
        'run.arms': 'Queue',
        'run.skipped': 'Finished, skipped',
        'run.interrupted': 'The previous session was interrupted; the process may still be running.',
        'phase.baseline': 'Baseline evaluation',
        'phase.prepare_iteration': 'Prepare iteration',
        'phase.model_level_agent': 'Model-level analysis',
        'phase.layer_level_agent': 'Layer diagnosis',
        'phase.decision_agent': 'Decision layer',
        'phase.solution_generation_agent': 'Generate candidates',
        'phase.write_trace': 'Write trace',
        'phase.repair_duplicate': 'Repair duplicates',
        'phase.build_transition': 'Build transition',
        'phase.evaluate': 'Evaluate',
        'phase.select': 'Select champion',
        'phase.commit': 'Commit ledger',
        'phase.finalize': 'Finalize',
        'phase.idle': 'Idle',
        'phase.interrupted': 'Interrupted',
        'status.completed': 'completed',
        'status.running': 'running',
        'status.partial': 'partial',
        'status.stopped': 'stopped',
        'status.failed': 'failed',
        'status.skipped': 'skipped',
        'status.pending': 'pending',
        'status.unknown': 'unknown',
        'results.title': 'Results',
        'results.search': 'Search runs',
        'results.empty': 'No runs to show yet.',
        'results.select': 'Select a run on the left.',
        'results.kpi.best': 'Best objective',
        'results.kpi.baseline': 'Baseline objective',
        'results.kpi.gain': 'Versus baseline',
        'results.kpi.simulations': 'Simulations',
        'results.kpi.rounds': 'Completed rounds',
        'results.kpi.termination': 'Termination',
        'results.chart': 'Objective curve',
        'results.byRound': 'By round',
        'results.bySim': 'By simulations',
        'results.noise': '±1.81% noise band',
        'results.champion': 'Round champion',
        'results.bestSoFar': 'Best so far',
        'results.baselineLine': 'Baseline',
        'results.roundsTable': 'Per-round metrics',
        'results.bestHardware': 'Best hardware',
        'results.timing': 'Stage timings',
        'results.basin': 'Basin coverage',
        'results.log': 'Run log',
        'results.axisMenu': 'Axis menu',
        'results.files': 'Artifacts',
        'results.noRound': 'Pick a round to inspect its probes.',
        'results.reload': 'Reload',
        'results.probesCount': 'Round probes',
        'results.decision': 'Decision',
        'results.bottlenecks': 'Bottleneck candidates',
        'results.hardware': 'Probe hardware',
        'results.applied': 'Applied change',
        'results.expectation': 'Expected',
        'results.rejected': 'Rejected',
        'results.tokens': 'tokens',
        'table.iteration': 'Round',
        'table.tool': 'Tool',
        'table.probes': 'Probes',
        'table.reused': 'Reused',
        'table.objective': 'objective',
        'table.best': 'Best',
        'table.change': 'Vs previous best',
        'table.newBest': 'New best',
        'table.tokens': 'tokens',
        'table.llmSeconds': 'LLM s',
        'table.wallSeconds': 'Wall s',
        'table.termination': 'Termination',
        'table.applied': 'Applied change',
        'probe.label': 'Probe',
        'probe.move': 'Move',
        'probe.axis': 'Axis',
        'probe.direction': 'Direction',
        'probe.improvement': 'Improvement',
        'probe.accepted': 'Accepted',
        'probe.error': 'Error',
        'probe.hardware': 'Hardware',
        'probe.fingerprint': 'Fingerprint',
        'probe.parent': 'Parent',
        'hardware.chip': 'Chiplet',
        'hardware.type': 'Type',
        'hardware.computeUnits': 'CU',
        'hardware.buffer': 'BUF',
        'hardware.macs': 'macs',
        'hardware.dram': 'dram_bw',
        'hardware.nop': 'nop_bw',
        'hardware.microBatch': 'micro_batch',
        'hardware.tensorParall': 'tensor_parall',
        'hardware.numChips': 'Chiplets',
        'hardware.layout': 'Layout',
        'compare.title': 'Compare runs',
        'compare.hint': 'Choose 2–8 runs and overlay objective curves by round or simulations.',
        'compare.normalized': 'Relative to each baseline',
        'compare.absolute': 'Absolute objective',
        'compare.generate': 'Compare',
        'compare.summary': 'Summary',
        'compare.chart': 'Comparison',
        'compare.empty': 'Choose at least two runs.',
        'compare.name': 'run',
        'compare.baseline': 'Baseline',
        'compare.best': 'Best',
        'compare.gain': 'Vs baseline',
        'compare.simulations': 'Simulations',
        'compare.rounds': 'Rounds',
        'compare.termination': 'Termination',
        'ledger.title': 'Design ledger',
        'ledger.run': 'run',
        'ledger.mode': 'Mode',
        'ledger.list': 'List',
        'ledger.stats': 'Stats',
        'ledger.limit': 'Limit',
        'ledger.order': 'Order',
        'ledger.iteration': 'Round',
        'ledger.tool': 'Tool',
        'ledger.min': 'Min objective',
        'ledger.max': 'Max objective',
        'ledger.errorsOnly': 'Failures only',
        'ledger.query': 'Query',
        'ledger.statistics': 'Stats',
        'ledger.total': 'Designs',
        'ledger.scored': 'Scored',
        'ledger.crashed': 'Failed',
        'ledger.hetero': 'Heterogeneous',
        'ledger.designs': 'Designs',
        'ledger.bestRows': 'Best designs',
        'ledger.empty': 'No matching designs.',
        'ledger.missing': 'design_ledger.sqlite is missing',
        'ledger.selectedDesign': 'Selected design',
        'ledger.metrics': 'Metrics',
        'ledger.detail': 'detail',
        'ledger.fingerprint': 'Fingerprint',
        'ledger.configHash': 'config hash',
        'settings.title': 'Settings',
        'settings.projectRoot': 'Project root',
        'settings.pythonPath': 'Python path',
        'settings.llmConfig': 'Default LLM config',
        'settings.llmProfile': 'Default LLM profile',
        'settings.llmTemperature': 'Default temperature',
        'settings.pollMs': 'Page poll interval (ms)',
        'settings.save': 'Save settings',
        'settings.saved': 'Settings saved',
        'settings.hint': 'Saved to the plugin data file under DSH_HOME; project files are untouched.',
        'settings.projectRootHint': 'Absolute path to cube_v4',
        'settings.pythonPathHint': 'python.exe used by the project',
        'settings.jobActive': 'Cannot change path settings while a job runs.',
        'settings.paths': 'Derived paths',
        'settings.settingsFile': 'Settings file',
        'toast.started': 'Experiment started',
        'toast.stopped': 'Stop requested',
        'toast.saved': 'Settings saved',
        'toast.envChecked': 'Environment check refreshed',
        'toast.zigzagStarted': 'ZigZag started',
        'toast.zigzagStopped': 'ZigZag stopped',
        'toast.copied': 'Copied',
        'error.loadFailed': 'Load failed',
        'error.startFailed': 'Start failed',
        'error.stopFailed': 'Stop failed',
        'error.zigzagFailed': 'ZigZag operation failed',
        'error.saveFailed': 'Save failed',
        'error.ledgerFailed': 'Ledger query failed',
      },
    }

    // ---------------------------------------------------------------------
    // Styles
    // ---------------------------------------------------------------------
    const CSS = `
      .ct-root {
        height: 100%;
        min-height: 0;
        display: flex;
        flex-direction: column;
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
      }
      .ct-top {
        position: sticky;
        top: 0;
        z-index: 4;
        background: var(--dsw-alias-bg-base);
        border-bottom: 1px solid var(--dsw-alias-border-l1);
        padding: calc(var(--dsh-frame-top-clearance, 0px) + 12px) 22px 0;
      }
      .ct-head { display: flex; align-items: flex-start; gap: 14px; flex-wrap: wrap; }
      .ct-title { font-size: 17px; font-weight: 650; letter-spacing: .1px; }
      .ct-sub { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
      .ct-head-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .ct-pills { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 9px; }
      .ct-pill {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 3px 9px; border-radius: 999px;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-secondary);
        font-size: 11.5px; line-height: 1.5; white-space: nowrap;
        max-width: 420px; overflow: hidden; text-overflow: ellipsis;
      }
      .ct-pill-ok { color: var(--dsw-alias-state-success-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, var(--dsw-alias-border-l1)); }
      .ct-pill-warn { color: var(--dsw-alias-state-warn-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1)); }
      .ct-pill-fail { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1)); }
      .ct-pill-run { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l1)); }
      .ct-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex: 0 0 auto; }
      .ct-tabs { display: flex; gap: 2px; margin-top: 11px; }
      .ct-tab {
        border: 0; background: transparent; cursor: pointer;
        padding: 8px 14px 9px; font-size: 13px; color: var(--dsw-alias-label-secondary);
        border-bottom: 2px solid transparent; font-family: inherit;
      }
      .ct-tab:hover { color: var(--dsw-alias-label-primary); }
      .ct-tab.active { color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-brand-primary); }
      .ct-body { flex: 1; min-height: 0; overflow: auto; padding: 14px 22px 48px; }
      .ct-card {
        background: var(--dsw-alias-bg-layer-1);
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 10px; padding: 14px; margin-bottom: 12px;
      }
      .ct-card-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
      .ct-card-title { font-size: 13px; font-weight: 650; }
      .ct-card-actions { margin-left: auto; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .ct-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        padding: 6px 11px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
        font-size: 12px; font-family: inherit; cursor: pointer; line-height: 1.45;
        transition: background .12s ease, border-color .12s ease;
      }
      .ct-btn:hover:not(:disabled) { border-color: var(--dsw-alias-border-l2); }
      .ct-btn:disabled { opacity: .5; cursor: not-allowed; }
      .ct-btn-primary { background: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); color: #fff; }
      .ct-btn-primary:hover:not(:disabled) { filter: brightness(1.06); }
      .ct-btn-ghost { background: transparent; border-color: transparent; color: var(--dsw-alias-label-secondary); }
      .ct-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
      .ct-btn-danger { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1)); background: transparent; }
      .ct-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
      .ct-btn-sm { padding: 3px 8px; font-size: 11.5px; }
      .ct-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
      .ct-field > label { font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
      .ct-field .ct-hint { font-size: 11px; color: var(--dsw-alias-label-secondary); opacity: .9; }
      .ct-input, .ct-select, .ct-textarea {
        width: 100%; box-sizing: border-box;
        padding: 6px 9px; border-radius: 7px;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
        font-size: 12.5px; font-family: inherit; outline: none;
      }
      .ct-input:focus, .ct-select:focus, .ct-textarea:focus { border-color: var(--dsw-alias-brand-primary); }
      .ct-textarea { min-height: 80px; resize: vertical; }
      .ct-form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px 14px; }
      .ct-check { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; cursor: pointer; }
      .ct-check input { accent-color: var(--dsw-alias-brand-primary); }
      .ct-empty { padding: 44px 20px; text-align: center; color: var(--dsw-alias-label-secondary); }
      .ct-muted { color: var(--dsw-alias-label-secondary); }
      .ct-mono { font-family: ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace; font-variant-numeric: tabular-nums; }
      .ct-banner { padding: 8px 11px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l1); font-size: 12px; margin-bottom: 10px; }
      .ct-banner-warn { color: var(--dsw-alias-state-warn-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 7%, transparent); }
      .ct-banner-fail { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 7%, transparent); }
      .ct-banner-info { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, transparent); }
      .ct-pill-row { display: flex; gap: 6px; flex-wrap: wrap; }
      .ct-presets { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; }
      .ct-preset {
        text-align: left; padding: 11px 12px; border-radius: 9px; cursor: pointer;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
        font-family: inherit; display: flex; flex-direction: column; gap: 4px;
      }
      .ct-preset:hover { border-color: var(--dsw-alias-border-l2); }
      .ct-preset.active { border-color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-2)); }
      .ct-preset strong { font-size: 12.5px; }
      .ct-preset span { font-size: 11.5px; color: var(--dsw-alias-label-secondary); line-height: 1.45; }
      .ct-split { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 14px; align-items: start; }
      .ct-runlist { border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; overflow: auto; max-height: calc(100vh - 250px); background: var(--dsw-alias-bg-layer-1); }
      .ct-runitem { padding: 9px 11px; border-bottom: 1px solid var(--dsw-alias-border-l1); cursor: pointer; display: flex; flex-direction: column; gap: 3px; }
      .ct-runitem:last-child { border-bottom: 0; }
      .ct-runitem:hover { background: var(--dsw-alias-bg-layer-2); }
      .ct-runitem.active { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, var(--dsw-alias-bg-layer-1)); }
      .ct-runitem .top { display: flex; align-items: center; gap: 7px; }
      .ct-runitem .name { font-weight: 600; font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ct-runitem .meta { font-size: 11px; color: var(--dsw-alias-label-secondary); display: flex; gap: 8px; flex-wrap: wrap; }
      .ct-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
      .ct-kpi { background: var(--dsw-alias-bg-layer-2); border-radius: 9px; padding: 10px 12px; min-width: 0; }
      .ct-kpi .k { font-size: 11px; color: var(--dsw-alias-label-secondary); }
      .ct-kpi .v { font-size: 16px; font-weight: 650; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ct-kpi .h { font-size: 10.5px; color: var(--dsw-alias-label-secondary); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ct-table-wrap { overflow: auto; max-height: 430px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; }
      .ct-table { width: 100%; border-collapse: collapse; font-size: 12px; }
      .ct-table th {
        position: sticky; top: 0; z-index: 1;
        background: var(--dsw-alias-bg-layer-2); text-align: left;
        padding: 7px 8px; font-weight: 600; color: var(--dsw-alias-label-secondary); white-space: nowrap;
        border-bottom: 1px solid var(--dsw-alias-border-l1);
      }
      .ct-table td { padding: 6px 8px; border-top: 1px solid var(--dsw-alias-border-l1); vertical-align: top; }
      .ct-table tr.clickable { cursor: pointer; }
      .ct-table tr.clickable:hover td { background: var(--dsw-alias-bg-layer-2); }
      .ct-table tr.selected td { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); }
      .ct-table .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
      .ct-table .nowrap { white-space: nowrap; }
      .ct-table .clip { max-width: 340px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ct-chipgrid { display: grid; gap: 8px; }
      .ct-chip {
        border: 1.5px solid var(--dsw-alias-border-l1); border-radius: 9px;
        padding: 8px; min-height: 82px; display: flex; flex-direction: column; gap: 5px;
        background: var(--dsw-alias-bg-layer-2); min-width: 0;
      }
      .ct-chip .idx { font-size: 10.5px; color: var(--dsw-alias-label-secondary); display: flex; justify-content: space-between; gap: 6px; }
      .ct-chip .cu { font-size: 15px; font-weight: 650; line-height: 1.2; }
      .ct-chip .meta { font-size: 10.5px; color: var(--dsw-alias-label-secondary); line-height: 1.4; overflow: hidden; text-overflow: ellipsis; }
      .ct-chip.empty { border-style: dashed; opacity: .45; }
      .ct-legend { display: flex; gap: 12px; flex-wrap: wrap; font-size: 11.5px; color: var(--dsw-alias-label-secondary); margin: 2px 0 8px; }
      .ct-legend i { display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin-right: 5px; vertical-align: -1px; }
      .ct-log {
        margin: 0; padding: 10px 12px; border-radius: 8px;
        background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l1);
        max-height: 340px; overflow: auto; font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
        font-size: 11.5px; line-height: 1.5; white-space: pre-wrap; word-break: break-word;
      }
      .ct-log.inline { max-height: 220px; }
      .ct-toast {
        position: fixed; right: 18px; bottom: 18px; z-index: 60;
        max-width: 460px; padding: 10px 13px; border-radius: 9px;
        border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-overlay);
        box-shadow: 0 10px 30px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent); font-size: 12.5px;
        display: flex; align-items: flex-start; gap: 9px;
      }
      .ct-toast.fail { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 50%, var(--dsw-alias-border-l1)); }
      .ct-toast.ok { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 50%, var(--dsw-alias-border-l1)); }
      .ct-toast .grow { flex: 1; min-width: 0; word-break: break-word; }
      .ct-toast button { border: 0; background: transparent; cursor: pointer; color: var(--dsw-alias-label-secondary); padding: 0 2px; }
      .ct-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .ct-row.tight { gap: 5px; }
      .ct-sep { width: 1px; height: 18px; background: var(--dsw-alias-border-l1); }
      .ct-toolbar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
      .ct-progress { height: 6px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); overflow: hidden; }
      .ct-progress > i { display: block; height: 100%; background: var(--dsw-alias-brand-primary); border-radius: 999px; transition: width .3s ease; }
      .ct-arm { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--dsw-alias-border-l1); font-size: 12px; }
      .ct-arm:last-child { border-bottom: 0; }
      .ct-arm .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ct-arm .dir { color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .ct-chart { width: 100%; display: block; overflow: visible; }
      .ct-chart text { fill: var(--dsw-alias-label-secondary); font-size: 10px; font-family: inherit; }
      .ct-chart .grid { stroke: var(--dsw-alias-border-l1); stroke-width: 1; }
      .ct-chart .axis { stroke: var(--dsw-alias-border-l2); stroke-width: 1; }
      .ct-chart .point { cursor: pointer; }
      .ct-chart .hit { fill: transparent; cursor: crosshair; }
      .ct-scroll-x { overflow-x: auto; }
      .ct-details { border-top: 1px solid var(--dsw-alias-border-l1); margin-top: 10px; padding-top: 8px; }
      .ct-details > summary { cursor: pointer; color: var(--dsw-alias-label-secondary); font-size: 12px; }
      .ct-details[open] > summary { margin-bottom: 8px; }
      .ct-mono-wrap { word-break: break-all; }
      .ct-linkish { color: var(--dsw-alias-brand-primary); cursor: pointer; }
      @media (max-width: 900px) {
        .ct-split { grid-template-columns: 1fr; }
        .ct-runlist { max-height: 280px; }
        .ct-top { padding-left: 14px; padding-right: 14px; }
        .ct-body { padding-left: 14px; padding-right: 14px; }
      }
    `

    // ---------------------------------------------------------------------
    // Small helpers
    // ---------------------------------------------------------------------
    const cx = (...parts) => parts.filter(Boolean).join(' ')
    const isNum = (value) => typeof value === 'number' && Number.isFinite(value)
    const fmtObj = (value) => (isNum(value) ? value.toExponential(2).replace('e+', 'e') : '—')
    const fmtNum = (value, digits = 2) => (isNum(value) ? Number(value).toFixed(digits) : '—')
    const fmtInt = (value) => (isNum(value) ? Math.round(value).toLocaleString('en-US') : '—')
    const fmtPct = (value, digits = 2) => {
      if (!isNum(value)) return '—'
      const sign = value > 0 ? '+' : ''
      return `${sign}${value.toFixed(digits)}%`
    }
    const fmtPct01 = (value, digits = 2) => {
      if (!isNum(value)) return '—'
      const sign = value > 0 ? '+' : ''
      return `${sign}${(value * 100).toFixed(digits)}%`
    }
    const fmtCU = (value) => {
      if (!isNum(value)) return '—'
      if (value >= 1024) return `${Math.round(value / 1024)}K`
      return String(Math.round(value))
    }
    const fmtDuration = (ms) => {
      if (!isNum(ms) || ms < 0) return '—'
      const seconds = Math.floor(ms / 1000)
      const hours = Math.floor(seconds / 3600)
      const minutes = Math.floor((seconds % 3600) / 60)
      const rest = seconds % 60
      if (hours > 0) return `${hours}h ${minutes}m`
      if (minutes > 0) return `${minutes}m ${rest}s`
      return `${rest}s`
    }
    const fmtSeconds = (value) => {
      if (!isNum(value)) return '—'
      if (value >= 3600) return `${(value / 3600).toFixed(2)}h`
      if (value >= 60) return `${(value / 60).toFixed(1)}m`
      return `${value.toFixed(1)}s`
    }
    const fmtTime = (value) => {
      if (!isNum(value)) return '—'
      try { return new Date(value).toLocaleString() } catch { return '—' }
    }
    const fmtClock = (value) => {
      if (!isNum(value)) return '—'
      try { return new Date(value).toLocaleTimeString() } catch { return '—' }
    }
    const seriesColor = (index) => [
      'var(--dsw-alias-brand-primary)',
      'var(--dsw-alias-state-success-primary)',
      'var(--dsw-alias-state-warn-primary)',
      'var(--dsw-alias-state-error-primary)',
      'var(--dsw-alias-label-secondary)',
      'color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-state-success-primary))',
      'color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, var(--dsw-alias-state-error-primary))',
      'color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-label-secondary))',
    ][index % 8]
    const statusTone = (status) => ({
      completed: 'ok',
      running: 'run',
      partial: 'warn',
      stopped: 'warn',
      failed: 'fail',
      skipped: 'idle',
      pending: 'idle',
    }[status] ?? 'idle')
    const phaseKey = (node) => `phase.${node ?? 'idle'}`
    const jobIsActive = (job) => job?.status === 'running' || job?.status === 'stopping'

    // ---------------------------------------------------------------------
    // API
    // ---------------------------------------------------------------------
    function createApi() {
      const base = new URL('./chiplet-tuner/api/', document.baseURI)
      const call = async (relative, options = {}) => {
        const url = new URL(relative, base)
        const init = { method: options.method ?? 'GET', headers: {}, cache: 'no-store' }
        if (options.body !== undefined) {
          init.headers['content-type'] = 'application/json'
          init.body = JSON.stringify(options.body)
        }
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 45_000)
        init.signal = controller.signal
        let response
        try {
          response = await fetch(url, init)
        } catch (error) {
          throw new Error(`无法连接控制台服务: ${String(error?.message ?? error)}`)
        } finally {
          clearTimeout(timer)
        }
        let payload = null
        try { payload = await response.json() } catch { /* non-JSON */ }
        if (!response.ok || !payload || payload.ok !== true) {
          const message = payload?.error?.message || `HTTP ${response.status} ${response.statusText}`
          const error = new Error(message)
          error.status = response.status
          error.code = payload?.error?.code
          throw error
        }
        return payload.data
      }
      return {
        bootstrap: () => call('bootstrap'),
        status: () => call('status'),
        env: (refresh) => call(`env${refresh ? '?refresh=1' : ''}`),
        runs: (refresh) => call(`runs${refresh ? '?refresh=1' : ''}`),
        run: (name) => call(`runs/${encodeURIComponent(name)}`),
        round: (name, iteration) => call(`runs/${encodeURIComponent(name)}/rounds/${iteration}`),
        log: (name, lines = 200) => call(`runs/${encodeURIComponent(name)}/log?lines=${lines}`),
        compare: (names) => call(`compare?runs=${encodeURIComponent(names.join(','))}`),
        ledger: (params) => {
          const search = new URLSearchParams()
          for (const [key, value] of Object.entries(params)) {
            if (value === undefined || value === null || value === '') continue
            search.set(key, value === true ? '1' : String(value))
          }
          return call(`ledger?${search.toString()}`)
        },
        startJob: (spec) => call('jobs', { method: 'POST', body: spec }),
        stopJob: () => call('jobs/stop', { method: 'POST', body: {} }),
        startZigzag: () => call('zigzag/start', { method: 'POST', body: {} }),
        stopZigzag: (force) => call('zigzag/stop', { method: 'POST', body: { force: force === true } }),
        settings: () => call('settings'),
        saveSettings: (patch) => call('settings', { method: 'POST', body: patch }),
      }
    }

    // ---------------------------------------------------------------------
    // Components
    // ---------------------------------------------------------------------
    const GLYPHS = {
      refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
      play: 'M8 5v14l11-7z',
      stop: 'M6 6h12v12H6z',
      chip: 'M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M7 7h10v10H7z',
      check: 'M20 6 9 17l-5-5',
      alert: 'M12 3 2 21h20L12 3zM12 9v5M12 17h.01',
      search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
      chevron: 'm6 9 6 6 6-6',
      copy: 'M9 9h10v10H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
      bolt: 'M13 2 3 14h7l-1 8 10-12h-7l1-8z',
      flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3',
    }

    function Glyph({ name, size = 14 }) {
      const filled = name === 'play' || name === 'stop'
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24',
        fill: filled ? 'currentColor' : 'none',
        stroke: filled ? 'none' : 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: false,
      }, h('path', { d: GLYPHS[name] ?? GLYPHS.chip }))
    }

    function Pill({ tone = 'idle', children, title }) {
      return h('span', { className: `ct-pill ct-pill-${tone}`, title }, h('i', { className: 'ct-dot' }), children)
    }

    function Button({ variant = 'secondary', size, onClick, disabled, title, children, type = 'button' }) {
      return h('button', {
        type,
        className: cx('ct-btn', `ct-btn-${variant}`, size === 'sm' && 'ct-btn-sm'),
        onClick,
        disabled: disabled === true,
        title,
      }, children)
    }

    function Field({ label, hint, children }) {
      return h('div', { className: 'ct-field' },
        label ? h('label', null, label) : null,
        children,
        hint ? h('span', { className: 'ct-hint' }, hint) : null,
      )
    }

    function TextInput({ value, onChange, placeholder, disabled }) {
      return h('input', {
        className: 'ct-input', value: value ?? '', placeholder,
        disabled: disabled === true,
        onChange: event => onChange(event.target.value),
      })
    }

    function NumberInput({ value, onChange, min, max, step, disabled }) {
      return h('input', {
        className: 'ct-input', type: 'number', value: value ?? '',
        min, max, step, disabled: disabled === true,
        onChange: event => onChange(event.target.value === '' ? '' : Number(event.target.value)),
      })
    }

    function Select({ value, onChange, options, disabled }) {
      return h('select', {
        className: 'ct-select', value: value ?? '',
        disabled: disabled === true,
        onChange: event => onChange(event.target.value),
      }, options.map(option => h('option', { key: String(option.value), value: option.value }, option.label)))
    }

    function Toggle({ checked, onChange, label, disabled }) {
      return h('label', { className: 'ct-check' },
        h('input', {
          type: 'checkbox', checked: checked === true, disabled: disabled === true,
          onChange: event => onChange(event.target.checked),
        }),
        label,
      )
    }

    function Card({ title, actions, children, className }) {
      return h('section', { className: cx('ct-card', className) },
        (title || actions) ? h('div', { className: 'ct-card-head' },
          title ? h('div', { className: 'ct-card-title' }, title) : null,
          actions ? h('div', { className: 'ct-card-actions' }, actions) : null,
        ) : null,
        children,
      )
    }

    function Empty({ text }) {
      return h('div', { className: 'ct-empty' }, text)
    }

    function Banner({ tone = 'warn', children }) {
      return h('div', { className: `ct-banner ct-banner-${tone}` }, children)
    }

    function Tabs({ tabs, active, onChange }) {
      return h('div', { className: 'ct-tabs', role: 'tablist' },
        tabs.map(tab => h('button', {
          key: tab.id, role: 'tab', 'aria-selected': active === tab.id,
          className: cx('ct-tab', active === tab.id && 'active'),
          onClick: () => onChange(tab.id),
        }, tab.label)),
      )
    }

    function Kpi({ label, value, hint, tone }) {
      return h('div', { className: 'ct-kpi' },
        h('div', { className: 'k' }, label),
        h('div', { className: 'v', style: tone ? { color: tone } : undefined, title: typeof value === 'string' ? value : undefined }, value),
        hint ? h('div', { className: 'h', title: hint }, hint) : null,
      )
    }

    function Legend({ items }) {
      return h('div', { className: 'ct-legend' },
        items.map(item => h('span', { key: item.label },
          h('i', { style: { background: item.color, opacity: item.dim ? 0.5 : 1 } }),
          item.label,
        )),
      )
    }

    function Toast({ toast, onClose }) {
      if (!toast) return null
      return h('div', { className: cx('ct-toast', toast.tone === 'error' ? 'fail' : 'ok') },
        h('span', { className: 'grow' }, toast.text),
        h('button', { onClick: onClose, title: 'Close', 'aria-label': 'Close' }, '×'),
      )
    }

    function ErrorBlock({ error, onRetry }) {
      if (!error) return null
      return h('div', { className: 'ct-banner ct-banner-fail' },
        h('div', { className: 'ct-row' },
          h('span', { style: { flex: 1 } }, String(error.message ?? error)),
          onRetry ? h(Button, { size: 'sm', onClick: onRetry }, '重试') : null,
        ),
      )
    }

    function copyText(text) {
      try {
        if (navigator?.clipboard?.writeText) {
          void navigator.clipboard.writeText(String(text))
          return true
        }
      } catch { /* ignore */ }
      return false
    }

    // ---------------------------------------------------------------------
    // Chart
    // ---------------------------------------------------------------------
    function LineChart({
      seriesList,
      height = 280,
      formatY = fmtObj,
      formatX = value => String(Math.round(value)),
      yLabel = 'objective',
      xLabel = 'round',
      bandValue = null,
      bandLabel = '',
    }) {
      const [hover, setHover] = useState(null)
      const allPoints = seriesList.flatMap(series => series.points.filter(point => isNum(point.x) && isNum(point.y) && point.y > 0))
      const data = allPoints.length > 0 ? seriesList.map(series => ({
        ...series,
        points: series.points.filter(point => isNum(point.x) && isNum(point.y) && point.y > 0),
      })) : seriesList
      if (allPoints.length === 0) return h(Empty, { text: '—' })

      const W = 760
      const H = height
      const pad = { left: 62, right: 16, top: 14, bottom: 30 }
      const innerW = Math.max(10, W - pad.left - pad.right)
      const innerH = Math.max(10, H - pad.top - pad.bottom)
      let xMin = Math.min(...allPoints.map(point => point.x))
      let xMax = Math.max(...allPoints.map(point => point.x))
      if (xMin === xMax) { xMin -= 1; xMax += 1 }
      const logs = allPoints.map(point => Math.log10(point.y))
      let yMin = Math.min(...logs)
      let yMax = Math.max(...logs)
      if (isNum(bandValue) && bandValue > 0) {
        yMin = Math.min(yMin, Math.log10(bandValue * 0.9819))
        yMax = Math.max(yMax, Math.log10(bandValue * 1.0181))
      }
      if (yMax - yMin < 0.2) { yMin -= 0.1; yMax += 0.1 }
      yMin -= (yMax - yMin) * 0.06
      yMax += (yMax - yMin) * 0.06

      const sx = value => pad.left + ((value - xMin) / (xMax - xMin)) * innerW
      const sy = value => pad.top + (1 - ((Math.log10(value) - yMin) / (yMax - yMin))) * innerH
      const yTicks = Array.from({ length: 5 }, (_, index) => yMin + ((yMax - yMin) * index) / 4)
      const xTicks = Array.from({ length: 5 }, (_, index) => xMin + ((xMax - xMin) * index) / 4)

      const pathOf = (series) => {
        if (series.points.length === 0) return ''
        if (series.step === true) {
          let path = `M ${sx(series.points[0].x).toFixed(2)} ${sy(series.points[0].y).toFixed(2)}`
          for (let index = 1; index < series.points.length; index += 1) {
            const previous = series.points[index - 1]
            const point = series.points[index]
            path += ` L ${sx(point.x).toFixed(2)} ${sy(previous.y).toFixed(2)} L ${sx(point.x).toFixed(2)} ${sy(point.y).toFixed(2)}`
          }
          return path
        }
        return series.points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${sx(point.x).toFixed(2)} ${sy(point.y).toFixed(2)}`).join(' ')
      }

      const onMove = (event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        if (rect.width <= 0) return
        const px = ((event.clientX - rect.left) / rect.width) * W
        const ratio = Math.min(1, Math.max(0, (px - pad.left) / innerW))
        const value = xMin + ratio * (xMax - xMin)
        let nearest = null
        for (const series of seriesList) {
          for (const point of series.points) {
            if (!isNum(point.x) || !isNum(point.y) || point.y <= 0) continue
            const distance = Math.abs(point.x - value)
            if (nearest === null || distance < nearest.distance) nearest = { x: point.x, distance }
          }
        }
        setHover(nearest === null || nearest.distance > (xMax - xMin) / 20 ? null : nearest.x)
      }

      const hoverRows = hover === null ? [] : seriesList.map(series => {
        let best = null
        for (const point of series.points) {
          if (!isNum(point.x)) continue
          const distance = Math.abs(point.x - hover)
          if (best === null || distance < best.distance) best = { point, distance }
        }
        return best === null ? null : {
          name: series.name,
          color: series.color,
          value: best.point.y,
          meta: best.point.meta,
        }
      }).filter(Boolean)

      const tooltipW = 186
      const tooltipH = 16 + hoverRows.length * 15
      const hoverX = hover === null ? 0 : sx(hover)
      const tooltipX = Math.min(W - tooltipW - 4, hoverX + 12)
      const tooltipY = pad.top + 4

      return h('svg', {
        className: 'ct-chart',
        viewBox: `0 0 ${W} ${H}`,
        width: '100%',
        role: 'img',
        onMouseMove: onMove,
        onMouseLeave: () => setHover(null),
      },
        isNum(bandValue) && bandValue > 0
          ? h('rect', {
            x: pad.left, y: sy(bandValue * 1.0181),
            width: innerW, height: Math.max(1, sy(bandValue * 0.9819) - sy(bandValue * 1.0181)),
            fill: 'var(--dsw-alias-state-warn-primary)', opacity: 0.1,
          })
          : null,
        yTicks.map((tick, index) => h('g', { key: `y-${index}` },
          h('line', {
            x1: pad.left, x2: pad.left + innerW,
            y1: pad.top + (innerH * index) / 4, y2: pad.top + (innerH * index) / 4,
            className: 'grid',
          }),
          h('text', {
            x: pad.left - 8,
            y: pad.top + (innerH * index) / 4 + 3,
            textAnchor: 'end',
          }, formatY(Math.pow(10, tick))),
        )),
        xTicks.map((tick, index) => h('g', { key: `x-${index}` },
          index > 0 ? h('line', {
            x1: pad.left + (innerW * index) / 4, x2: pad.left + (innerW * index) / 4,
            y1: pad.top, y2: pad.top + innerH, className: 'grid',
          }) : null,
          h('text', {
            x: pad.left + (innerW * index) / 4,
            y: H - 10,
            textAnchor: index === 0 ? 'start' : index === 4 ? 'end' : 'middle',
          }, formatX(tick)),
        )),
        h('line', {
          x1: pad.left, x2: pad.left + innerW, y1: pad.top + innerH, y2: pad.top + innerH,
          className: 'axis',
        }),
        h('text', { x: pad.left, y: 10, textAnchor: 'start' }, yLabel),
        h('text', { x: W - pad.right, y: H - 10, textAnchor: 'end' }, xLabel),
        isNum(bandValue) && bandValue > 0
          ? h('text', {
            x: pad.left + innerW - 4,
            y: Math.max(pad.top + 10, sy(bandValue * 1.0181) - 3),
            textAnchor: 'end',
          }, bandLabel || 'noise')
          : null,
        seriesList.map((series, index) => h('path', {
          key: `line-${index}`,
          d: pathOf(series),
          fill: 'none',
          stroke: series.color,
          strokeWidth: series.width ?? 1.8,
          strokeDasharray: series.dashed === true ? '5 4' : undefined,
          opacity: series.dim === true ? 0.55 : 1,
          strokeLinejoin: 'round',
          strokeLinecap: 'round',
        })),
        seriesList.flatMap((series, seriesIndex) => series.points.map((point, pointIndex) => (
          h('circle', {
            key: `point-${seriesIndex}-${pointIndex}`,
            cx: sx(point.x), cy: sy(point.y),
            r: point.meta?.isNewBest === true ? 3.4 : 2.5,
            fill: point.meta?.isNewBest === true ? series.color : 'var(--dsw-alias-bg-layer-1)',
            stroke: series.color,
            strokeWidth: 1.4,
            opacity: series.dim === true ? 0.6 : 1,
          }, h('title', null, `${series.name}: ${formatY(point.y)} @ ${formatX(point.x)}`))
        ))),
        hover === null ? null : h('g', { pointerEvents: 'none' },
          h('line', {
            x1: hoverX, x2: hoverX, y1: pad.top, y2: pad.top + innerH,
            stroke: 'var(--dsw-alias-border-l2)', strokeWidth: 1, strokeDasharray: '3 3',
          }),
          h('rect', {
            x: tooltipX, y: tooltipY, width: tooltipW, height: tooltipH, rx: 6,
            fill: 'var(--dsw-alias-bg-overlay)',
            stroke: 'var(--dsw-alias-border-l1)',
          }),
          hoverRows.map((row, index) => h('g', { key: `tip-${index}` },
            h('rect', {
              x: tooltipX + 8, y: tooltipY + 8 + index * 15,
              width: 7, height: 7, rx: 2, fill: row.color,
            }),
            h('text', {
              x: tooltipX + 20, y: tooltipY + 15 + index * 15,
              fill: 'var(--dsw-alias-label-primary)', fontSize: 10.5,
            }, `${row.name}: ${formatY(row.value)}`),
          )),
          h('text', {
            x: tooltipX + 8, y: tooltipY + tooltipH - 4,
            fill: 'var(--dsw-alias-label-secondary)', fontSize: 9.5,
          }, `${xLabel} ${formatX(hover)}`),
        ),
      )
    }

    // ---------------------------------------------------------------------
    // Hardware
    // ---------------------------------------------------------------------
    function chipColor(type) {
      if (type === 'os') return 'var(--dsw-alias-state-success-primary)'
      if (type === 'ws') return 'var(--dsw-alias-brand-primary)'
      if (type === 'balanced' || type === 'os+ws' || type === 'ws+os') return 'var(--dsw-alias-state-warn-primary)'
      return 'var(--dsw-alias-label-secondary)'
    }

    function ChipGrid({ hardware, tr }) {
      if (!hardware || !Array.isArray(hardware.chiplets) || hardware.chiplets.length === 0) {
        return h(Empty, { text: '—' })
      }
      const chiplets = hardware.chiplets
      let cols = isNum(hardware.chip_x) && hardware.chip_x > 0 ? hardware.chip_x : Math.min(4, chiplets.length)
      let rows = isNum(hardware.chip_y) && hardware.chip_y > 0 ? hardware.chip_y : Math.ceil(chiplets.length / cols)
      if (cols * rows < chiplets.length) { cols = Math.min(4, chiplets.length); rows = Math.ceil(chiplets.length / cols) }
      const cells = []
      for (let index = 0; index < cols * rows; index += 1) {
        const chiplet = chiplets[index]
        if (chiplet === undefined) {
          cells.push(h('div', { key: `empty-${index}`, className: 'ct-chip empty' }, h('div', { className: 'idx' }, `#${index}`)))
          continue
        }
        const color = chipColor(chiplet.type)
        cells.push(h('div', {
          key: `chip-${index}`,
          className: 'ct-chip',
          style: {
            borderColor: color,
            background: `color-mix(in srgb, ${color} 8%, var(--dsw-alias-bg-layer-2))`,
          },
          title: `#${index} · ${chiplet.type ?? '—'} · CU ${fmtInt(chiplet.compute_units)} · BUF ${fmtInt(chiplet.buffer_size)} · macs ${chiplet.macs ?? '—'}`,
        },
          h('div', { className: 'idx' },
            h('span', null, `#${index}`),
            h('span', { style: { color } }, chiplet.type ?? '—'),
          ),
          h('div', { className: 'cu', style: { color } }, fmtCU(chiplet.compute_units)),
          h('div', { className: 'meta' }, `BUF ${fmtCU(chiplet.buffer_size)}${chiplet.macs ? ` · ${chiplet.macs}` : ''}`),
        ))
      }
      const types = [...new Set(chiplets.map(chiplet => chiplet.type).filter(Boolean))]
      return h('div', null,
        h('div', { className: 'ct-legend' },
          types.map(type => h('span', { key: String(type) }, h('i', { style: { background: chipColor(type) } }), type)),
          isNum(hardware.chip_x) && isNum(hardware.chip_y)
            ? h('span', null, `${hardware.chip_x}×${hardware.chip_y}`)
            : null,
        ),
        h('div', { className: 'ct-chipgrid', style: { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } }, cells),
        h('div', { className: 'ct-pills', style: { marginTop: 10 } },
          h(Pill, null, `${tr('hardware.numChips')} ${hardware.num_chiplets ?? chiplets.length}`),
          isNum(hardware.dram_bw) ? h(Pill, null, `dram ${hardware.dram_bw}`) : null,
          isNum(hardware.nop_bw) ? h(Pill, null, `nop ${hardware.nop_bw}`) : null,
          isNum(hardware.micro_batch) ? h(Pill, null, `mb ${hardware.micro_batch}`) : null,
          isNum(hardware.tensor_parall) ? h(Pill, null, `tp ${hardware.tensor_parall}`) : null,
        ),
      )
    }

    // ---------------------------------------------------------------------
    // Round detail
    // ---------------------------------------------------------------------
    function RoundDetailPanel({ api, runName, iteration, tr, onToast }) {
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(false)
      const [error, setError] = useState(null)
      const [probeIndex, setProbeIndex] = useState(-1)
      const [reloadKey, setReloadKey] = useState(0)

      useEffect(() => {
        if (!runName || !isNum(iteration) || iteration < 0) {
          setData(null)
          setProbeIndex(-1)
          return undefined
        }
        let cancelled = false
        setLoading(true)
        setError(null)
        api.round(runName, iteration)
          .then((value) => {
            if (cancelled) return
            setData(value)
            setProbeIndex(value.probes.length > 0 ? 0 : -1)
          })
          .catch((err) => {
            if (cancelled) return
            setError(err)
            onToast?.({ tone: 'error', text: String(err.message ?? err) })
          })
          .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
      }, [api, runName, iteration, reloadKey])

      if (!isNum(iteration) || iteration < 0) {
        return h(Empty, { text: tr('results.noRound') })
      }
      if (loading && data === null) return h(Empty, { text: tr('common.loading') })
      if (error) return h(ErrorBlock, { error, onRetry: () => setReloadKey(value => value + 1) })
      if (!data) return h(Empty, { text: tr('results.noRound') })

      const round = data.round
      const selected = probeIndex >= 0 ? data.probes[probeIndex] : null
      return h('div', null,
        h('div', { className: 'ct-card-head' },
          h('div', { className: 'ct-card-title' }, `${tr('table.iteration')} ${data.iteration}${round?.tool ? ` · ${round.tool}` : ''}`),
          h('div', { className: 'ct-card-actions' },
            round ? h(Pill, { tone: round.beatRecord ? 'ok' : 'idle' }, round.termination ?? '—') : null,
            round ? h(Pill, null, `${tr('table.probes')} ${round.probes} · ${tr('table.reused')} ${round.reused}`) : null,
          ),
        ),
        round?.appliedChange?.summary
          ? h(Banner, { tone: 'info' }, `${tr('results.applied')}: ${round.appliedChange.summary}`)
          : null,
        data.decision
          ? h('div', { className: 'ct-card', style: { background: 'var(--dsw-alias-bg-layer-2)' } },
            h('div', { className: 'ct-card-head' }, h('div', { className: 'ct-card-title' }, tr('results.decision'))),
            h('div', { className: 'ct-row tight' },
              data.decision.tool ? h(Pill, { tone: 'run' }, data.decision.tool) : null,
              data.decision.tool_name ? h(Pill, null, data.decision.tool_name) : null,
            ),
            data.decision.question ? h('div', { style: { marginTop: 8, fontSize: 12 } }, data.decision.question) : null,
            data.decision.reason ? h('div', { className: 'ct-muted', style: { marginTop: 4, fontSize: 11.5 } }, data.decision.reason) : null,
            data.decision.expectation ? h('div', { className: 'ct-muted', style: { marginTop: 4, fontSize: 11.5 } }, `${tr('results.expectation')}: ${data.decision.expectation}`) : null,
            data.decision.rejected ? h('div', { className: 'ct-muted', style: { marginTop: 4, fontSize: 11.5 } }, `${tr('results.rejected')}: ${data.decision.rejected}`) : null,
          )
          : null,
        data.bottlenecks
          ? h('div', { className: 'ct-card', style: { background: 'var(--dsw-alias-bg-layer-2)' } },
            h('div', { className: 'ct-card-head' }, h('div', { className: 'ct-card-title' }, tr('results.bottlenecks'))),
            data.bottlenecks.candidates.map((candidate, index) => h('div', {
              key: index,
              style: { padding: '6px 0', borderBottom: '1px solid var(--dsw-alias-border-l1)' },
            },
              h('div', { className: 'ct-row tight' },
                h('strong', { style: { fontSize: 12 } }, candidate.layerName ?? '—'),
                candidate.operatorGroup ? h(Pill, null, candidate.operatorGroup) : null,
                candidate.confidence ? h(Pill, { tone: candidate.confidence === 'high' ? 'ok' : 'idle' }, candidate.confidence) : null,
              ),
              candidate.evidence.length > 0
                ? h('div', { className: 'ct-muted', style: { fontSize: 11, marginTop: 2 } }, candidate.evidence.join(' · '))
                : null,
            )),
          )
          : null,
        h('div', { className: 'ct-card', style: { background: 'var(--dsw-alias-bg-layer-2)' } },
          h('div', { className: 'ct-card-head' },
            h('div', { className: 'ct-card-title' }, `${tr('results.probesCount')} · ${data.probes.length}`),
            data.report?.terminationReason ? h('div', { className: 'ct-card-actions' }, h(Pill, null, data.report.terminationReason)) : null,
          ),
          data.probes.length === 0
            ? h(Empty, { text: '—' })
            : h('div', { className: 'ct-table-wrap' },
              h('table', { className: 'ct-table' },
                h('thead', null, h('tr', null,
                  h('th', null, tr('probe.label')),
                  h('th', null, tr('probe.move')),
                  h('th', null, tr('probe.axis')),
                  h('th', null, tr('probe.direction')),
                  h('th', { className: 'num' }, tr('table.objective')),
                  h('th', { className: 'num' }, tr('probe.improvement')),
                  h('th', null, tr('table.reused')),
                  h('th', null, tr('probe.accepted')),
                  h('th', null, tr('probe.error')),
                )),
                h('tbody', null, data.probes.map((probe, index) => h('tr', {
                  key: probe.label ?? index,
                  className: cx('clickable', index === probeIndex && 'selected'),
                  onClick: () => setProbeIndex(index),
                },
                  h('td', { className: 'nowrap' }, probe.label ?? `#${probe.index}`),
                  h('td', { className: 'nowrap' }, probe.move ?? '—'),
                  h('td', { className: 'nowrap' }, probe.axis ?? '—'),
                  h('td', { className: 'nowrap' }, probe.direction ?? '—'),
                  h('td', { className: 'num' }, fmtObj(probe.objective)),
                  h('td', { className: 'num' }, fmtPct(probe.improvementPct)),
                  h('td', null, probe.reused ? tr('common.yes') : ''),
                  h('td', null, probe.accepted ? tr('common.yes') : ''),
                  h('td', { className: 'clip', title: probe.error ?? '' }, probe.error ?? ''),
                ))),
              ),
            ),
        ),
        selected
          ? h('div', { className: 'ct-card' },
            h('div', { className: 'ct-card-head' },
              h('div', { className: 'ct-card-title' }, `${tr('results.hardware')} · ${selected.label ?? ''}`),
              h('div', { className: 'ct-card-actions' },
                selected.objective != null ? h(Pill, { tone: 'run' }, fmtObj(selected.objective)) : null,
                selected.fingerprint ? h(Pill, { className: 'ct-mono' }, selected.fingerprint) : null,
              ),
            ),
            h(ChipGrid, { hardware: selected.hardware, tr }),
          )
          : null,
      )
    }

    // ---------------------------------------------------------------------
    // Run tab
    // ---------------------------------------------------------------------
    function RunTab({ api, status, bootstrap, runs, tr, onToast, onRefreshStatus }) {
      const settings = bootstrap?.settings ?? {}
      const env = status?.env ?? bootstrap?.env ?? null
      const zigzag = status?.zigzag ?? bootstrap?.zigzag ?? null
      const jobSnap = status?.job ?? null
      const job = jobSnap?.job ?? null
      const progress = jobSnap?.progress ?? null
      const active = jobIsActive(job)

      const [preset, setPreset] = useState('single')
      const [starting, setStarting] = useState(false)
      const [stopping, setStopping] = useState(false)
      const [confirmStop, setConfirmStop] = useState(false)
      const [zigzagBusy, setZigzagBusy] = useState(false)
      const [envBusy, setEnvBusy] = useState(false)
      const [advanced, setAdvanced] = useState(false)
      const [formError, setFormError] = useState(null)
      const [form, setForm] = useState({
        iterations: 10,
        workload: 'mixed',
        dataset: 'sharegpt',
        computeScale: 512,
        tools: 'tool2',
        initialChipletType: 'balanced',
        simulator: 'compass',
        outputDir: '',
        mockLlm: false,
        resume: false,
        evaluationTimeoutS: 1800,
        llmConfig: '',
        llmProfile: '',
        llmTemperature: '',
        order: 'baseline,tool1,tool2,tool3,mixed',
        outputPrefix: '',
      })
      const logRef = useRef(null)

      useEffect(() => {
        setForm(current => ({
          ...current,
          llmConfig: current.llmConfig || settings.llmConfig || '',
          llmProfile: current.llmProfile || settings.llmProfile || '',
          llmTemperature: current.llmTemperature === '' ? (settings.llmTemperature ?? 0.2) : current.llmTemperature,
        }))
      }, [settings.llmConfig, settings.llmProfile, settings.llmTemperature])

      useEffect(() => {
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
      }, [jobSnap?.logTail])

      const set = (key, value) => setForm(current => ({ ...current, [key]: value }))

      const applyPreset = (nextPreset) => {
        setPreset(nextPreset)
        setFormError(null)
        if (nextPreset === 'smoke') {
          setForm(current => ({ ...current, iterations: 2, tools: 'none', mockLlm: true, resume: false, simulator: 'compass', outputDir: '' }))
        } else if (nextPreset === 'five') {
          setForm(current => ({ ...current, iterations: 10, resume: false, order: 'baseline,tool1,tool2,tool3,mixed', outputPrefix: '' }))
        } else if (nextPreset === 'resume') {
          setForm(current => ({ ...current, resume: true, iterations: 10, outputDir: current.outputDir || '' }))
        } else {
          setForm(current => ({ ...current, iterations: 10, resume: false, mockLlm: false }))
        }
      }

      const buildSpec = () => {
        if (preset === 'five') {
          return {
            kind: 'five',
            iterations: form.iterations,
            order: form.order,
            outputPrefix: form.outputPrefix,
            evaluationTimeoutS: form.evaluationTimeoutS,
          }
        }
        return {
          kind: 'single',
          iterations: form.iterations,
          workload: form.workload,
          dataset: form.dataset,
          computeScale: form.computeScale,
          tools: form.tools,
          initialChipletType: form.initialChipletType,
          simulator: form.simulator,
          outputDir: form.outputDir,
          mockLlm: form.mockLlm,
          resume: form.resume || preset === 'resume',
          evaluationTimeoutS: form.evaluationTimeoutS,
          llmConfig: form.llmConfig || settings.llmConfig,
          llmProfile: form.llmProfile || settings.llmProfile,
          llmTemperature: form.llmTemperature === '' ? settings.llmTemperature : Number(form.llmTemperature),
        }
      }

      const start = async () => {
        if (preset === 'resume' && form.outputDir.trim() === '') {
          setFormError(new Error(tr('run.resumeMissing')))
          return
        }
        setStarting(true)
        setFormError(null)
        try {
          const result = await api.startJob(buildSpec())
          const started = result?.job
          onToast?.({
            tone: 'ok',
            text: started ? `${tr('toast.started')} · ${started.kind === 'five' ? 'five-arm' : started.arms?.[0]?.dirName ?? ''}` : tr('toast.started'),
          })
          await onRefreshStatus?.()
        } catch (error) {
          setFormError(error)
        } finally {
          setStarting(false)
        }
      }

      const stop = async () => {
        setConfirmStop(false)
        setStopping(true)
        try {
          await api.stopJob()
          onToast?.({ tone: 'ok', text: tr('toast.stopped') })
          await onRefreshStatus?.()
        } catch (error) {
          onToast?.({ tone: 'error', text: String(error.message ?? error) })
        } finally {
          setStopping(false)
        }
      }

      const toggleZigzag = async (startIt) => {
        setZigzagBusy(true)
        try {
          if (startIt) await api.startZigzag()
          else await api.stopZigzag(false)
          onToast?.({ tone: 'ok', text: startIt ? tr('toast.zigzagStarted') : tr('toast.zigzagStopped') })
          await onRefreshStatus?.()
        } catch (error) {
          onToast?.({ tone: 'error', text: String(error.message ?? error) })
        } finally {
          setZigzagBusy(false)
        }
      }

      const checkEnv = async () => {
        setEnvBusy(true)
        try {
          await api.env(true)
          onToast?.({ tone: 'ok', text: tr('toast.envChecked') })
          await onRefreshStatus?.()
        } catch (error) {
          onToast?.({ tone: 'error', text: String(error.message ?? error) })
        } finally {
          setEnvBusy(false)
        }
      }

      const envTone = env === null ? 'idle' : env.ok ? 'ok' : 'fail'
      const zigzagTone = zigzag?.listening ? 'ok' : 'warn'
      const jobTone = job === null ? 'idle' : job.status === 'running' ? 'run' : statusTone(job.status)
      const currentArm = job && Array.isArray(job.arms) ? job.arms[job.currentArm] ?? null : null
      const targetRounds = progress?.targetRounds ?? form.iterations
      const completedRounds = progress?.completedRounds ?? 0
      const progressPct = targetRounds > 0 ? Math.min(100, (completedRounds / targetRounds) * 100) : 0
      const resumeOptions = (runs ?? [])
        .filter(run => run.hasCheckpoint)
        .map(run => ({ value: run.name, label: `${run.name} · ${run.completedRounds} ${tr('common.rounds')}` }))

      return h('div', null,
        formError ? h(ErrorBlock, { error: formError }) : null,
        job?.status === 'interrupted' ? h(Banner, { tone: 'warn' }, tr('run.interrupted')) : null,
        h('div', { className: 'ct-card' },
          h('div', { className: 'ct-card-head' },
            h('div', { className: 'ct-card-title' }, tr('run.title')),
            h('div', { className: 'ct-card-actions' },
              h(Pill, { tone: envTone }, env === null ? tr('common.loading') : env.ok ? tr('header.envOk') : tr('header.envFail')),
              h(Pill, { tone: zigzagTone }, zigzag?.listening ? `${tr('header.zigzagOnline')} :18888` : tr('header.zigzagOffline')),
              h(Button, { size: 'sm', onClick: checkEnv, disabled: envBusy }, envBusy ? tr('common.loading') : tr('common.check')),
              zigzag?.listening
                ? (zigzag.managed
                  ? h(Button, { size: 'sm', variant: 'danger', onClick: () => toggleZigzag(false), disabled: zigzagBusy }, tr('run.zigzagStop'))
                  : null)
                : h(Button, { size: 'sm', variant: 'primary', onClick: () => toggleZigzag(true), disabled: zigzagBusy }, tr('run.zigzagStart')),
            ),
          ),
          h('div', { className: 'ct-sub', style: { marginBottom: 10 } }, tr('run.subtitle')),
          env === null ? null : h('div', { className: 'ct-pills' },
            env.checks.map(check => h(Pill, {
              key: check.id,
              tone: check.status === 'ok' ? 'ok' : check.status === 'warn' ? 'warn' : 'fail',
              title: `${check.label}: ${check.detail}${check.hint ? `\n${check.hint}` : ''}`,
            }, `${check.label}`)),
          ),
          env !== null && !env.ok
            ? h('div', { style: { marginTop: 10 } }, h(Banner, { tone: 'fail' },
              h('div', { className: 'ct-row' },
                h('span', { style: { flex: 1 } }, env.checks.filter(check => check.status === 'fail').map(check => `${check.label}: ${check.detail}${check.hint ? `（${check.hint}）` : ''}`).join(' · ')),
                h(Button, { size: 'sm', onClick: checkEnv, disabled: envBusy }, tr('common.check')),
              ),
            ))
            : null,
        ),
        h('div', { className: 'ct-card' },
          h('div', { className: 'ct-card-head' }, h('div', { className: 'ct-card-title' }, tr('run.preset'))),
          h('div', { className: 'ct-presets' },
            [
              { id: 'smoke', title: tr('run.preset.smoke.title'), desc: tr('run.preset.smoke.desc') },
              { id: 'single', title: tr('run.preset.single.title'), desc: tr('run.preset.single.desc') },
              { id: 'five', title: tr('run.preset.five.title'), desc: tr('run.preset.five.desc') },
              { id: 'resume', title: tr('run.preset.resume.title'), desc: tr('run.preset.resume.desc') },
            ].map(item => h('button', {
              key: item.id,
              className: cx('ct-preset', preset === item.id && 'active'),
              onClick: () => applyPreset(item.id),
              disabled: active,
            }, h('strong', null, item.title), h('span', null, item.desc))),
          ),
        ),
        h('div', { className: 'ct-card' },
          h('div', { className: 'ct-card-head' },
            h('div', { className: 'ct-card-title' }, tr('run.title')),
            h('div', { className: 'ct-card-actions' },
              active ? h(Pill, { tone: 'run' }, tr('header.jobRunning')) : h(Pill, null, tr('header.jobIdle')),
              confirmStop
                ? h('div', { className: 'ct-row tight' },
                  h('span', { className: 'ct-muted' }, tr('run.confirmStop')),
                  h(Button, { size: 'sm', variant: 'danger', onClick: stop, disabled: stopping }, stopping ? tr('run.stopping') : tr('run.stop')),
                  h(Button, { size: 'sm', variant: 'ghost', onClick: () => setConfirmStop(false) }, tr('common.cancel')),
                )
                : h(Button, { size: 'sm', variant: active ? 'danger' : 'ghost', onClick: () => setConfirmStop(true), disabled: !active || stopping }, active ? tr('run.stop') : tr('run.stop')),
              h(Button, { variant: 'primary', onClick: start, disabled: active || starting }, starting ? tr('run.starting') : tr('run.start')),
            ),
          ),
          preset === 'five'
            ? h('div', { className: 'ct-form-grid' },
              h(Field, { label: tr('run.form.iterations') }, h(NumberInput, { value: form.iterations, min: 1, max: 999, onChange: value => set('iterations', value), disabled: active })),
              h(Field, { label: tr('run.form.order'), hint: 'baseline,tool1,tool2,tool3,mixed' }, h(TextInput, { value: form.order, onChange: value => set('order', value), disabled: active })),
              h(Field, { label: tr('run.form.outputPrefix'), hint: tr('run.form.outputPrefixHint') }, h(TextInput, { value: form.outputPrefix, placeholder: '可选', onChange: value => set('outputPrefix', value), disabled: active })),
              h(Field, { label: tr('run.form.evaluationTimeout'), hint: tr('run.form.evaluationTimeoutHint') }, h(NumberInput, { value: form.evaluationTimeoutS, min: 30, max: 86400, onChange: value => set('evaluationTimeoutS', value), disabled: active })),
            )
            : h('div', { className: 'ct-form-grid' },
              h(Field, { label: tr('run.form.iterations') }, h(NumberInput, { value: form.iterations, min: 1, max: 999, onChange: value => set('iterations', value), disabled: active })),
              h(Field, { label: tr('run.form.workload') }, h(Select, { value: form.workload, onChange: value => set('workload', value), disabled: active, options: [
                { value: 'mixed', label: 'mixed' },
                { value: 'chunked_prefill', label: 'chunked_prefill' },
                { value: 'decode', label: 'decode' },
                { value: 'prefill', label: 'prefill' },
              ] })),
              h(Field, { label: tr('run.form.dataset') }, h(Select, { value: form.dataset, onChange: value => set('dataset', value), disabled: active, options: [
                { value: 'sharegpt', label: 'sharegpt' },
                { value: 'govreport', label: 'govreport' },
              ] })),
              h(Field, { label: tr('run.form.computeScale') }, h(Select, { value: form.computeScale, onChange: value => set('computeScale', Number(value)), disabled: active, options: [
                { value: 512, label: '512' },
                { value: 2048, label: '2048' },
                { value: 64, label: '64' },
              ] })),
              h(Field, { label: tr('run.form.tools') }, h(TextInput, { value: form.tools, placeholder: 'tool2 / tool1,tool2,tool3 / none', onChange: value => set('tools', value), disabled: active })),
              h(Field, { label: tr('run.form.initialType') }, h(Select, { value: form.initialChipletType, onChange: value => set('initialChipletType', value), disabled: active, options: [
                { value: 'balanced', label: 'balanced' },
                { value: 'ws', label: 'ws' },
                { value: 'os', label: 'os' },
              ] })),
              h(Field, { label: tr('run.form.simulator') }, h(Select, { value: form.simulator, onChange: value => set('simulator', value), disabled: active, options: [
                { value: 'compass', label: 'compass' },
                { value: 'generic-files', label: 'generic-files' },
              ] })),
              h(Field, { label: tr('run.form.outputDir'), hint: tr('run.form.outputDirHint') }, h(TextInput, { value: form.outputDir, placeholder: 'runs/gui_tool2_...', onChange: value => set('outputDir', value), disabled: active || preset === 'resume' })),
              h(Field, { label: tr('run.form.evaluationTimeout'), hint: tr('run.form.evaluationTimeoutHint') }, h(NumberInput, { value: form.evaluationTimeoutS, min: 30, max: 86400, onChange: value => set('evaluationTimeoutS', value), disabled: active })),
            ),
          preset === 'resume'
            ? h('div', { className: 'ct-form-grid', style: { marginTop: 10 } },
              h(Field, { label: tr('run.form.outputDir'), hint: tr('run.form.resumeHint') }, h(Select, {
                value: form.outputDir.replace(/^runs\//, ''),
                onChange: value => set('outputDir', `runs/${value}`),
                disabled: active,
                options: [{ value: '', label: '—' }, ...resumeOptions],
              })),
            )
            : null,
          h('div', { className: 'ct-row', style: { marginTop: 10 } },
            h(Toggle, { checked: form.mockLlm, onChange: value => set('mockLlm', value), label: tr('run.form.mockLlm'), disabled: active || preset === 'five' }),
            h(Toggle, { checked: form.resume || preset === 'resume', onChange: value => set('resume', value), label: tr('run.form.resume'), disabled: active || preset === 'five' }),
            h('button', {
              className: 'ct-btn ct-btn-ghost ct-btn-sm',
              onClick: () => setAdvanced(current => !current),
            }, advanced ? tr('common.collapse') : tr('common.advanced')),
          ),
          advanced
            ? h('div', { className: 'ct-form-grid', style: { marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--dsw-alias-border-l1)' } },
              h(Field, { label: tr('run.form.llmConfig') }, h(TextInput, { value: form.llmConfig, onChange: value => set('llmConfig', value), disabled: active || form.mockLlm })),
              h(Field, { label: tr('run.form.llmProfile') }, h(TextInput, { value: form.llmProfile, onChange: value => set('llmProfile', value), disabled: active || form.mockLlm })),
              h(Field, { label: tr('run.form.llmTemperature') }, h(NumberInput, { value: form.llmTemperature, min: 0, max: 2, step: 0.1, onChange: value => set('llmTemperature', value), disabled: active || form.mockLlm })),
            )
            : null,
        ),
        h('div', { className: 'ct-card' },
          h('div', { className: 'ct-card-head' },
            h('div', { className: 'ct-card-title' }, tr('run.job')),
            h('div', { className: 'ct-card-actions' },
              job ? h(Pill, { tone: jobTone }, job.status) : h(Pill, null, tr('header.jobIdle')),
              job ? h('span', { className: 'ct-muted' }, `${fmtTime(job.startedAt)}`) : null,
            ),
          ),
          job === null
            ? h(Empty, { text: tr('run.noJob') })
            : h('div', null,
              h('div', { className: 'ct-kpi-grid' },
                h(Kpi, { label: tr('run.currentArm'), value: currentArm?.label ?? '—', hint: currentArm?.dirName ? `runs/${currentArm.dirName}` : '' }),
                h(Kpi, { label: tr('run.phase'), value: tr(phaseKey(progress?.lastNode)), hint: progress?.lastNode ?? '' }),
                h(Kpi, { label: tr('run.rounds'), value: targetRounds ? `${completedRounds} / ${targetRounds}` : `${completedRounds}` }),
                h(Kpi, { label: tr('run.probes'), value: fmtInt(progress?.probes ?? 0), hint: progress?.liveProbes ? `live +${progress.liveProbes}` : '' }),
                h(Kpi, { label: tr('run.best'), value: fmtObj(progress?.bestScore), hint: progress?.bestIteration != null ? `${tr('table.iteration')} ${progress.bestIteration}` : '' }),
                h(Kpi, { label: tr('run.elapsed'), value: job.startedAt ? fmtDuration((status?.now ?? Date.now()) - job.startedAt) : '—', hint: job.startedAt ? fmtClock(job.startedAt) : '' }),
              ),
              h('div', { className: 'ct-progress', style: { marginTop: 10 } }, h('i', { style: { width: `${progressPct}%` } })),
              job.error ? h('div', { style: { marginTop: 8 } }, h(Banner, { tone: 'warn' }, job.error)) : null,
              Array.isArray(job.arms) && job.arms.length > 1
                ? h('div', { style: { marginTop: 10 } },
                  h('div', { className: 'ct-card-title', style: { marginBottom: 4 } }, tr('run.arms')),
                  job.arms.map(arm => h('div', { key: arm.key, className: 'ct-arm' },
                    h(Pill, { tone: statusTone(arm.status) }, arm.status),
                    h('span', { className: 'label' }, arm.label),
                    h('span', { className: 'dir' }, `runs/${arm.dirName}`),
                    arm.error ? h('span', { className: 'ct-muted', style: { fontSize: 11 } }, arm.error) : null,
                  )),
                )
                : null,
              h('div', { style: { marginTop: 10 } },
                h('div', { className: 'ct-card-head' },
                  h('div', { className: 'ct-card-title' }, tr('run.log')),
                  h('div', { className: 'ct-card-actions' },
                    h(Button, { size: 'sm', variant: 'ghost', onClick: () => onRefreshStatus?.() }, tr('common.refresh')),
                  ),
                ),
                h('pre', { className: 'ct-log', ref: logRef }, jobSnap?.logTail ? jobSnap.logTail : tr('run.logEmpty')),
              ),
            ),
        ),
      )
    }

    // ---------------------------------------------------------------------
    // Results tab
    // ---------------------------------------------------------------------
    function ResultsTab({ api, runs, runsLoading, status, tr, onToast, onRefreshRuns }) {
      const [search, setSearch] = useState('')
      const [selectedName, setSelectedName] = useState(null)
      const [detail, setDetail] = useState(null)
      const [detailLoading, setDetailLoading] = useState(false)
      const [detailError, setDetailError] = useState(null)
      const [roundIteration, setRoundIteration] = useState(-1)
      const [xMode, setXMode] = useState('round')
      const [refreshing, setRefreshing] = useState(false)

      useEffect(() => {
        if (selectedName !== null && runs.some(run => run.name === selectedName)) return
        const preferred = runs.find(run => run.name === 'r10_tool3') ?? runs[0]
        setSelectedName(preferred?.name ?? null)
      }, [runs, selectedName])

      const loadDetail = useCallback(async (name, silent = false) => {
        if (!name) return
        if (!silent) setDetailLoading(true)
        setDetailError(null)
        try {
          const value = await api.run(name)
          setDetail(value)
        } catch (error) {
          setDetailError(error)
          if (!silent) onToast?.({ tone: 'error', text: String(error.message ?? error) })
        } finally {
          if (!silent) setDetailLoading(false)
        }
      }, [api, onToast])

      useEffect(() => {
        setDetail(null)
        setRoundIteration(-1)
        if (selectedName) void loadDetail(selectedName)
      }, [selectedName, loadDetail])

      useEffect(() => {
        if (!selectedName) return undefined
        const id = setInterval(() => { void loadDetail(selectedName, true) }, 9000)
        return () => clearInterval(id)
      }, [selectedName, loadDetail])

      const filtered = runs.filter(run => search.trim() === '' || run.name.toLowerCase().includes(search.trim().toLowerCase()))
      const info = detail?.info ?? null
      const series = detail?.series ?? []
      const rounds = detail?.rounds ?? []
      const currentJob = status?.job?.job ?? null
      const currentProgress = status?.job?.progress ?? null

      const chartSeries = useMemo(() => {
        if (series.length === 0) return []
        const getX = row => (xMode === 'sim' ? row.cumulative : row.iteration)
        const champion = {
          name: tr('results.champion'),
          color: 'var(--dsw-alias-brand-primary)',
          points: series.map(row => ({
            x: getX(row), y: row.objective,
            meta: { isNewBest: row.isNewBest === true, iteration: row.iteration },
          })),
        }
        const best = {
          name: tr('results.bestSoFar'),
          color: 'var(--dsw-alias-state-success-primary)',
          step: true,
          width: 2,
          points: series.map(row => ({
            x: getX(row), y: row.best,
            meta: { isNewBest: false, iteration: row.iteration },
          })),
        }
        const list = [champion, best]
        if (isNum(info?.baseline)) {
          list.push({
            name: tr('results.baselineLine'),
            color: 'var(--dsw-alias-label-secondary)',
            dashed: true,
            dim: true,
            width: 1.2,
            points: [
              { x: getX(series[0]), y: info.baseline },
              { x: getX(series[series.length - 1]), y: info.baseline },
            ],
          })
        }
        return list
      }, [series, xMode, info?.baseline, tr])

      const timingRows = detail?.timing ?? []
      const timingTotal = timingRows.reduce((sum, row) => sum + (row.totalS ?? 0), 0)
      const bestMetrics = detail?.bestMetrics ?? null

      return h('div', { className: 'ct-split' },
        h('div', null,
          h('div', { className: 'ct-card', style: { padding: 10 } },
            h('div', { className: 'ct-row', style: { marginBottom: 8 } },
              h('div', { style: { position: 'relative', flex: 1 } },
                h('input', {
                  className: 'ct-input', value: search, placeholder: tr('results.search'),
                  onChange: event => setSearch(event.target.value),
                  style: { paddingLeft: 28 },
                }),
                h('span', { style: { position: 'absolute', left: 9, top: 7, color: 'var(--dsw-alias-label-secondary)' } }, h(Glyph, { name: 'search', size: 13 })),
              ),
              h(Button, {
                size: 'sm', variant: 'ghost', title: tr('common.refresh'),
                onClick: async () => {
                  setRefreshing(true)
                  try { await onRefreshRuns?.(true); if (selectedName) await loadDetail(selectedName, true) } finally { setRefreshing(false) }
                },
              }, h(Glyph, { name: 'refresh', size: 13 })),
            ),
            runsLoading ? h('div', { className: 'ct-muted', style: { fontSize: 11.5, padding: '4px 2px' } }, tr('common.loading')) : null,
            h('div', { className: 'ct-runlist' },
              filtered.length === 0
                ? h(Empty, { text: tr('results.empty') })
                : filtered.map(run => h('div', {
                  key: run.name,
                  className: cx('ct-runitem', run.name === selectedName && 'active'),
                  onClick: () => setSelectedName(run.name),
                },
                  h('div', { className: 'top' },
                    h('span', { className: 'name', title: run.name }, run.name),
                    h('span', { style: { marginLeft: 'auto' } }, h(Pill, { tone: statusTone(run.status) }, run.status)),
                  ),
                  h('div', { className: 'meta' },
                    h('span', { className: 'ct-mono' }, fmtObj(run.bestScore)),
                    h('span', null, `${run.completedRounds}/${run.iterations ?? '—'} 轮`),
                    h('span', null, `${fmtInt(run.simulations)} 仿真`),
                    h('span', { tone: 'idle', style: { color: run.gainPct != null && run.gainPct < -2 ? 'var(--dsw-alias-state-success-primary)' : 'var(--dsw-alias-label-secondary)' } }, fmtPct(run.gainPct)),
                  ),
                )),
            ),
          ),
        ),
        h('div', null,
          detailError ? h(ErrorBlock, { error: detailError, onRetry: () => selectedName && loadDetail(selectedName) }) : null,
          detailLoading && detail === null ? h(Empty, { text: tr('common.loading') }) : null,
          detail === null && !detailLoading ? h(Empty, { text: tr('results.select') }) : null,
          detail !== null && info !== null
            ? h('div', null,
              h('div', { className: 'ct-card' },
                h('div', { className: 'ct-card-head' },
                  h('div', null,
                    h('div', { className: 'ct-card-title', style: { fontSize: 15 } }, info.name),
                    h('div', { className: 'ct-muted ct-mono', style: { fontSize: 11, marginTop: 2, wordBreak: 'break-all' } }, info.path ?? ''),
                  ),
                  h('div', { className: 'ct-card-actions' },
                    h(Pill, { tone: statusTone(info.status) }, info.status),
                    currentJob && currentProgress?.name === info.name && jobIsActive(currentJob)
                      ? h(Pill, { tone: 'run' }, `${tr('header.jobRunning')} · ${tr(phaseKey(currentProgress?.lastNode))}`)
                      : null,
                    h(Button, { size: 'sm', variant: 'ghost', onClick: () => selectedName && loadDetail(selectedName), disabled: refreshing }, h(Glyph, { name: 'refresh', size: 13 }), tr('results.reload')),
                  ),
                ),
                h('div', { className: 'ct-kpi-grid' },
                  h(Kpi, { label: tr('results.kpi.best'), value: fmtObj(info.bestScore), hint: info.bestIteration != null ? `${tr('table.iteration')} ${info.bestIteration}` : '' }),
                  h(Kpi, { label: tr('results.kpi.baseline'), value: fmtObj(info.baseline) }),
                  h(Kpi, { label: tr('results.kpi.gain'), value: fmtPct(info.gainPct), tone: info.gainPct != null && info.gainPct < -2 ? 'var(--dsw-alias-state-success-primary)' : undefined }),
                  h(Kpi, { label: tr('results.kpi.simulations'), value: fmtInt(info.simulations) }),
                  h(Kpi, { label: tr('results.kpi.rounds'), value: `${info.completedRounds}/${info.iterations ?? '—'}` }),
                  h(Kpi, { label: tr('results.kpi.termination'), value: info.termination ?? '—', hint: info.lastNode ? tr(phaseKey(info.lastNode)) : '' }),
                ),
              ),
              h('div', { className: 'ct-card' },
                h('div', { className: 'ct-card-head' },
                  h('div', { className: 'ct-card-title' }, tr('results.chart')),
                  h('div', { className: 'ct-card-actions' },
                    h(Button, { size: 'sm', variant: xMode === 'round' ? 'primary' : 'ghost', onClick: () => setXMode('round') }, tr('results.byRound')),
                    h(Button, { size: 'sm', variant: xMode === 'sim' ? 'primary' : 'ghost', onClick: () => setXMode('sim') }, tr('results.bySim')),
                  ),
                ),
                chartSeries.length > 0
                  ? h(LineChart, {
                    seriesList: chartSeries,
                    height: 300,
                    xLabel: xMode === 'sim' ? 'simulations' : 'round',
                    yLabel: 'objective',
                    formatX: xMode === 'sim' ? fmtInt : value => String(Math.round(value)),
                    formatY: fmtObj,
                    bandValue: info.bestScore,
                    bandLabel: tr('results.noise'),
                  })
                  : h(Empty, { text: '—' }),
                h('div', { className: 'ct-pills' },
                  h(Pill, null, tr('results.champion')),
                  h(Pill, null, tr('results.bestSoFar')),
                  isNum(info.bestScore) ? h(Pill, { tone: 'warn' }, `${tr('results.noise')}: ${fmtObj(info.bestScore * 0.9819)} – ${fmtObj(info.bestScore * 1.0181)}`) : null,
                ),
              ),
              h('div', { className: 'ct-card' },
                h('div', { className: 'ct-card-head' }, h('div', { className: 'ct-card-title' }, tr('results.roundsTable'))),
                rounds.length === 0
                  ? h(Empty, { text: '—' })
                  : h('div', { className: 'ct-table-wrap' },
                    h('table', { className: 'ct-table' },
                      h('thead', null, h('tr', null,
                        h('th', null, tr('table.iteration')),
                        h('th', null, tr('table.tool')),
                        h('th', { className: 'num' }, tr('table.probes')),
                        h('th', { className: 'num' }, tr('table.reused')),
                        h('th', { className: 'num' }, tr('table.objective')),
                        h('th', { className: 'num' }, tr('table.change')),
                        h('th', null, tr('table.newBest')),
                        h('th', { className: 'num' }, tr('table.tokens')),
                        h('th', { className: 'num' }, tr('table.llmSeconds')),
                        h('th', { className: 'num' }, tr('table.wallSeconds')),
                        h('th', null, tr('table.termination')),
                        h('th', null, tr('table.applied')),
                      )),
                      h('tbody', null, rounds.map(round => h('tr', {
                        key: round.iteration,
                        className: cx('clickable', round.iteration === roundIteration && 'selected'),
                        onClick: () => setRoundIteration(round.iteration),
                      },
                        h('td', { className: 'nowrap' }, round.iteration),
                        h('td', { className: 'nowrap' }, round.tool ?? '—'),
                        h('td', { className: 'num' }, round.probes),
                        h('td', { className: 'num' }, round.reused),
                        h('td', { className: 'num ct-mono' }, fmtObj(round.championObjective)),
                        h('td', { className: 'num' }, fmtPct(round.gainVsBestPct)),
                        h('td', null, round.beatRecord ? h(Pill, { tone: 'ok' }, tr('common.yes')) : ''),
                        h('td', { className: 'num' }, fmtInt(round.tokens)),
                        h('td', { className: 'num' }, fmtNum(round.llmSeconds, 1)),
                        h('td', { className: 'num' }, fmtNum(round.wallSeconds, 0)),
                        h('td', { className: 'nowrap' }, round.termination ?? '—'),
                        h('td', { className: 'clip', title: round.appliedChange?.summary ?? '' }, round.appliedChange?.summary ?? '—'),
                      ))),
                    ),
                  ),
              ),
              h('div', { className: 'ct-card' },
                h('div', { className: 'ct-card-head' },
                  h('div', { className: 'ct-card-title' }, `${tr('results.probesCount')} · ${tr('table.iteration')} ${roundIteration < 0 ? '—' : roundIteration}`),
                  h('div', { className: 'ct-card-actions' }, roundIteration >= 0 ? h(Button, { size: 'sm', variant: 'ghost', onClick: () => setRoundIteration(-1) }, tr('common.collapse')) : null),
                ),
                h(RoundDetailPanel, {
                  api, runName: info.name, iteration: roundIteration, tr, onToast,
                }),
              ),
              h('div', { className: 'ct-card' },
                h('div', { className: 'ct-card-head' }, h('div', { className: 'ct-card-title' }, tr('results.bestHardware'))),
                detail.bestHardware ? h(ChipGrid, { hardware: detail.bestHardware, tr }) : h(Empty, { text: '—' }),
                bestMetrics
                  ? h('div', { className: 'ct-kpi-grid', style: { marginTop: 12 } },
                    h(Kpi, { label: 'latency', value: fmtObj(bestMetrics.latency) }),
                    h(Kpi, { label: 'energy', value: fmtObj(bestMetrics.energy) }),
                    h(Kpi, { label: 'mc', value: fmtNum(bestMetrics.mc, 3) }),
                    h(Kpi, { label: 'compute scale', value: bestMetrics.computeScale ?? '—', hint: `target ${bestMetrics.targetComputeScale ?? '—'} · penalty ${fmtNum(bestMetrics.penalty, 3)}` }),
                    h(Kpi, { label: 'edp', value: fmtObj(bestMetrics.edp) }),
                  )
                  : null,
              ),
              h('div', { className: 'ct-card' },
                h('div', { className: 'ct-card-head' }, h('div', { className: 'ct-card-title' }, tr('results.basin'))),
                (detail.basinCoverage ?? []).length === 0
                  ? h(Empty, { text: '—' })
                  : h('div', { className: 'ct-table-wrap', style: { maxHeight: 240 } },
                    h('table', { className: 'ct-table' },
                      h('thead', null, h('tr', null,
                        h('th', null, tr('hardware.numChips')),
                        h('th', null, tr('hardware.type')),
                        h('th', { className: 'num' }, tr('ledger.designs')),
                        h('th', { className: 'num' }, tr('ledger.scored')),
                        h('th', { className: 'num' }, tr('compare.best')),
                        h('th', null, tr('probe.fingerprint')),
                      )),
                      h('tbody', null, (detail.basinCoverage ?? []).map((row, index) => h('tr', { key: index },
                        h('td', null, row.basin?.num_chiplets ?? '—'),
                        h('td', null, row.basin?.chiplet_type ?? '—'),
                        h('td', { className: 'num' }, row.designs),
                        h('td', { className: 'num' }, row.scored),
                        h('td', { className: 'num ct-mono' }, fmtObj(row.best_objective)),
                        h('td', { className: 'ct-mono', style: { fontSize: 11 } }, row.best_fingerprint ?? '—'),
                      ))),
                    ),
                  ),
              ),
              timingRows.length > 0
                ? h('div', { className: 'ct-card' },
                  h('div', { className: 'ct-card-head' },
                    h('div', { className: 'ct-card-title' }, tr('results.timing')),
                    h('div', { className: 'ct-card-actions' }, h(Pill, null, fmtSeconds(timingTotal))),
                  ),
                  h('div', { className: 'ct-table-wrap', style: { maxHeight: 240 } },
                    h('table', { className: 'ct-table' },
                      h('thead', null, h('tr', null,
                        h('th', null, 'component'),
                        h('th', { className: 'num' }, 'count'),
                        h('th', { className: 'num' }, 'total'),
                        h('th', { className: 'num' }, 'avg'),
                        h('th', { className: 'num' }, 'share'),
                      )),
                      h('tbody', null, timingRows.map(row => h('tr', { key: row.component },
                        h('td', { className: 'nowrap' }, row.component),
                        h('td', { className: 'num' }, row.count),
                        h('td', { className: 'num' }, fmtSeconds(row.totalS)),
                        h('td', { className: 'num' }, fmtSeconds(row.avgS)),
                        h('td', { className: 'num' }, timingTotal > 0 ? `${(((row.totalS ?? 0) / timingTotal) * 100).toFixed(1)}%` : '—'),
                      ))),
                    ),
                  ),
                )
                : null,
              h('div', { className: 'ct-card' },
                h('div', { className: 'ct-card-head' }, h('div', { className: 'ct-card-title' }, tr('results.files'))),
                h('div', { className: 'ct-pills' },
                  [['summary', detail.files?.summary], ['metrics', detail.files?.metrics], ['checkpoint', detail.files?.checkpoint], ['ledger', detail.files?.ledger], ['timing', detail.files?.timing], ['pareto', detail.files?.pareto]]
                    .map(([name, yes]) => h(Pill, { key: name, tone: yes ? 'ok' : 'idle' }, `${name}: ${yes ? '✓' : '—'}`)),
                ),
                h('div', { className: 'ct-table-wrap', style: { marginTop: 8, maxHeight: 180 } },
                  h('table', { className: 'ct-table' },
                    h('tbody', null, Object.entries(detail.paths ?? {}).map(([name, value]) => h('tr', { key: name },
                      h('td', { className: 'nowrap' }, name),
                      h('td', { className: 'ct-mono', style: { fontSize: 11, wordBreak: 'break-all' } }, value ?? '—'),
                      h('td', { className: 'nowrap' }, h(Button, { size: 'sm', variant: 'ghost', onClick: () => { copyText(value); onToast?.({ tone: 'ok', text: tr('toast.copied') }) } }, tr('common.copy'))),
                    ))),
                  ),
                ),
              ),
              h('details', { className: 'ct-details' },
                h('summary', null, tr('results.log')),
                h('pre', { className: 'ct-log' }, detail.log?.text || '—'),
              ),
              h('details', { className: 'ct-details' },
                h('summary', null, tr('results.axisMenu')),
                h('pre', { className: 'ct-log inline' }, detail.axisMenu || '—'),
              ),
            )
            : null,
        ),
      )
    }

    // ---------------------------------------------------------------------
    // Compare tab
    // ---------------------------------------------------------------------
    function CompareTab({ api, runs, tr, onToast }) {
      const [selected, setSelected] = useState([])
      const [normalized, setNormalized] = useState(true)
      const [xMode, setXMode] = useState('sim')
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(false)
      const [error, setError] = useState(null)

      useEffect(() => {
        setSelected(current => {
          const valid = current.filter(name => runs.some(run => run.name === name))
          if (valid.length >= 2) return valid
          const preferred = runs.filter(run => run.name.startsWith('r10_')).slice(0, 5).map(run => run.name)
          if (preferred.length >= 2) return preferred
          return runs.slice(0, 2).map(run => run.name)
        })
      }, [runs])

      const toggle = (name) => setSelected(current => current.includes(name)
        ? current.filter(item => item !== name)
        : (current.length >= 8 ? current : [...current, name]))

      const generate = async () => {
        if (selected.length < 2) {
          onToast?.({ tone: 'error', text: tr('compare.empty') })
          return
        }
        setLoading(true)
        setError(null)
        try {
          const value = await api.compare(selected)
          setData(value)
        } catch (err) {
          setError(err)
        } finally {
          setLoading(false)
        }
      }

      useEffect(() => {
        if (data !== null && selected.length >= 2) {
          const available = new Set(data.runs.map(run => run.name))
          if (selected.some(name => !available.has(name))) setData(null)
        }
      }, [selected, data])

      const seriesList = useMemo(() => {
        if (data === null) return []
        return data.runs.map((run, index) => ({
          name: run.name,
          color: seriesColor(index),
          points: run.series.map(row => ({
            x: xMode === 'sim' ? row.cumulative : row.iteration,
            y: normalized && isNum(run.baseline) && run.baseline !== 0 ? row.objective / run.baseline : row.objective,
            meta: { isNewBest: row.isNewBest === true, iteration: row.iteration },
          })),
        }))
      }, [data, normalized, xMode])

      return h('div', null,
        h('div', { className: 'ct-card' },
          h('div', { className: 'ct-card-head' },
            h('div', { className: 'ct-card-title' }, tr('compare.title')),
            h('div', { className: 'ct-card-actions' },
              h(Button, { size: 'sm', variant: normalized ? 'primary' : 'ghost', onClick: () => setNormalized(true) }, tr('compare.normalized')),
              h(Button, { size: 'sm', variant: !normalized ? 'primary' : 'ghost', onClick: () => setNormalized(false) }, tr('compare.absolute')),
              h(Button, { size: 'sm', variant: xMode === 'sim' ? 'primary' : 'ghost', onClick: () => setXMode('sim') }, tr('results.bySim')),
              h(Button, { size: 'sm', variant: xMode === 'round' ? 'primary' : 'ghost', onClick: () => setXMode('round') }, tr('results.byRound')),
              h(Button, { size: 'sm', variant: 'primary', onClick: generate, disabled: loading || selected.length < 2 }, loading ? tr('common.loading') : tr('compare.generate')),
            ),
          ),
          h('div', { className: 'ct-muted', style: { fontSize: 11.5, marginBottom: 8 } }, tr('compare.hint')),
          runs.length === 0
            ? h(Empty, { text: tr('results.empty') })
            : h('div', { className: 'ct-table-wrap', style: { maxHeight: 260 } },
              h('table', { className: 'ct-table' },
                h('thead', null, h('tr', null,
                  h('th', null, ''),
                  h('th', null, tr('compare.name')),
                  h('th', null, tr('status.completed')),
                  h('th', null, tr('table.tools')),
                  h('th', { className: 'num' }, tr('compare.best')),
                  h('th', { className: 'num' }, tr('compare.simulations')),
                  h('th', { className: 'num' }, tr('compare.rounds')),
                )),
                h('tbody', null, runs.map(run => h('tr', {
                  key: run.name,
                  className: 'clickable',
                  onClick: () => toggle(run.name),
                },
                  h('td', null, h('input', { type: 'checkbox', checked: selected.includes(run.name), readOnly: true, style: { accentColor: 'var(--dsw-alias-brand-primary)' } })),
                  h('td', { className: 'nowrap' }, run.name),
                  h('td', null, h(Pill, { tone: statusTone(run.status) }, run.status)),
                  h('td', { className: 'nowrap' }, (run.tools ?? []).join(', ') || '—'),
                  h('td', { className: 'num ct-mono' }, fmtObj(run.bestScore)),
                  h('td', { className: 'num' }, fmtInt(run.simulations)),
                  h('td', { className: 'num' }, `${run.completedRounds}/${run.iterations ?? '—'}`),
                ))),
              ),
            ),
        ),
        error ? h(ErrorBlock, { error, onRetry: generate }) : null,
        data !== null
          ? h('div', null,
            h('div', { className: 'ct-card' },
              h('div', { className: 'ct-card-head' },
                h('div', { className: 'ct-card-title' }, tr('compare.chart')),
                h('div', { className: 'ct-card-actions' }, h(Pill, null, normalized ? tr('compare.normalized') : tr('compare.absolute'))),
              ),
              h(Legend, { items: data.runs.map((run, index) => ({ label: run.name, color: seriesColor(index) })) }),
              seriesList.length > 0
                ? h(LineChart, {
                  seriesList,
                  height: 320,
                  xLabel: xMode === 'sim' ? 'simulations' : 'round',
                  yLabel: normalized ? 'objective / baseline' : 'objective',
                  formatX: xMode === 'sim' ? fmtInt : value => String(Math.round(value)),
                  formatY: normalized ? value => `${value.toFixed(2)}×` : fmtObj,
                })
                : h(Empty, { text: tr('compare.empty') }),
            ),
            h('div', { className: 'ct-card' },
              h('div', { className: 'ct-card-head' }, h('div', { className: 'ct-card-title' }, tr('compare.summary'))),
              h('div', { className: 'ct-table-wrap' },
                h('table', { className: 'ct-table' },
                  h('thead', null, h('tr', null,
                    h('th', null, tr('compare.name')),
                    h('th', null, tr('status.completed')),
                    h('th', { className: 'num' }, tr('compare.baseline')),
                    h('th', { className: 'num' }, tr('compare.best')),
                    h('th', { className: 'num' }, tr('compare.gain')),
                    h('th', { className: 'num' }, tr('compare.simulations')),
                    h('th', { className: 'num' }, tr('compare.rounds')),
                    h('th', null, tr('table.tools')),
                    h('th', null, tr('compare.termination')),
                  )),
                  h('tbody', null, data.runs.map(run => h('tr', { key: run.name },
                    h('td', { className: 'nowrap' }, run.name),
                    h('td', null, h(Pill, { tone: statusTone(run.status) }, run.status)),
                    h('td', { className: 'num ct-mono' }, fmtObj(run.baseline)),
                    h('td', { className: 'num ct-mono' }, fmtObj(run.bestScore)),
                    h('td', { className: 'num' }, fmtPct(run.gainPct)),
                    h('td', { className: 'num' }, fmtInt(run.simulations)),
                    h('td', { className: 'num' }, `${run.completedRounds}/${run.iterations ?? '—'}`),
                    h('td', { className: 'nowrap' }, (run.tools ?? []).join(', ') || '—'),
                    h('td', { className: 'nowrap' }, run.termination ?? '—'),
                  ))),
                ),
              ),
            ),
          )
          : null,
      )
    }

    // ---------------------------------------------------------------------
    // Ledger tab
    // ---------------------------------------------------------------------
    function LedgerTab({ api, runs, tr, onToast }) {
      const [runName, setRunName] = useState('')
      const [mode, setMode] = useState('list')
      const [limit, setLimit] = useState(100)
      const [order, setOrder] = useState('objective')
      const [iteration, setIteration] = useState('')
      const [tool, setTool] = useState('')
      const [minObjective, setMinObjective] = useState('')
      const [maxObjective, setMaxObjective] = useState('')
      const [errorsOnly, setErrorsOnly] = useState(false)
      const [rows, setRows] = useState([])
      const [total, setTotal] = useState(0)
      const [stats, setStats] = useState(null)
      const [design, setDesign] = useState(null)
      const [loading, setLoading] = useState(false)
      const [error, setError] = useState(null)

      useEffect(() => {
        if (runName !== '' && runs.some(run => run.name === runName && run.hasLedger)) return
        const preferred = runs.find(run => run.hasLedger && run.name === 'r10_tool3')
          ?? runs.find(run => run.hasLedger)
          ?? runs.find(run => run.hasLedger)
        setRunName(preferred?.name ?? '')
      }, [runs, runName])

      const query = useCallback(async (nextMode) => {
        if (!runName) return
        const effectiveMode = nextMode ?? mode
        setLoading(true)
        setError(null)
        try {
          const value = await api.ledger({
            run: runName,
            mode: effectiveMode,
            limit,
            order,
            iteration,
            tool,
            minObjective,
            maxObjective,
            errorsOnly,
          })
          if (effectiveMode === 'stats') setStats(value)
          else {
            setRows(value.rows ?? [])
            setTotal(value.total ?? 0)
          }
        } catch (err) {
          setError(err)
          onToast?.({ tone: 'error', text: String(err.message ?? err) })
        } finally {
          setLoading(false)
        }
      }, [api, runName, mode, limit, order, iteration, tool, minObjective, maxObjective, errorsOnly, onToast])

      useEffect(() => {
        if (!runName) return
        setStats(null)
        setRows([])
        setDesign(null)
        void query('list')
      }, [runName])

      const openDesign = async (row) => {
        if (!row.fingerprint) {
          onToast?.({ tone: 'error', text: '该行没有 fingerprint，无法打开设计详情' })
          return
        }
        try {
          const value = await api.ledger({
            run: runName,
            mode: 'design',
            fingerprint: row.fingerprint,
            configHash: row.config_hash ?? row.configHash,
          })
          setDesign(value?.design ?? null)
        } catch (err) {
          onToast?.({ tone: 'error', text: String(err.message ?? err) })
        }
      }

      const selectedRun = runs.find(run => run.name === runName) ?? null
      const toolOptions = [{ value: '', label: tr('common.all') }, { value: 'tool1', label: 'tool1' }, { value: 'tool2', label: 'tool2' }, { value: 'tool3', label: 'tool3' }, { value: 'none', label: 'none' }]

      return h('div', null,
        h('div', { className: 'ct-card' },
          h('div', { className: 'ct-card-head' },
            h('div', { className: 'ct-card-title' }, tr('ledger.title')),
            h('div', { className: 'ct-card-actions' },
              h(Button, { size: 'sm', variant: mode === 'list' ? 'primary' : 'ghost', onClick: () => { setMode('list'); void query('list') } }, tr('ledger.list')),
              h(Button, { size: 'sm', variant: mode === 'stats' ? 'primary' : 'ghost', onClick: () => { setMode('stats'); void query('stats') } }, tr('ledger.stats')),
              h(Button, { size: 'sm', variant: 'primary', onClick: () => query(), disabled: loading || !runName }, loading ? tr('common.loading') : tr('ledger.query')),
            ),
          ),
          h('div', { className: 'ct-form-grid' },
            h(Field, { label: tr('ledger.run') }, h(Select, {
              value: runName,
              onChange: value => setRunName(value),
              options: [{ value: '', label: '—' }, ...runs.filter(run => run.hasLedger).map(run => ({ value: run.name, label: run.name }))],
            })),
            h(Field, { label: tr('ledger.limit') }, h(NumberInput, { value: limit, min: 1, max: 500, onChange: value => setLimit(value) })),
            h(Field, { label: tr('ledger.order') }, h(Select, {
              value: order,
              onChange: value => setOrder(value),
              options: [
                { value: 'objective', label: 'objective' },
                { value: 'created_at', label: 'created_at' },
                { value: 'iteration', label: 'iteration' },
              ],
            })),
            h(Field, { label: tr('ledger.iteration') }, h(NumberInput, { value: iteration, min: 0, max: 999, onChange: value => setIteration(value) })),
            h(Field, { label: tr('ledger.tool') }, h(Select, { value: tool, onChange: value => setTool(value), options: toolOptions })),
            h(Field, { label: tr('ledger.min') }, h(TextInput, { value: minObjective, onChange: value => setMinObjective(value) })),
            h(Field, { label: tr('ledger.max') }, h(TextInput, { value: maxObjective, onChange: value => setMaxObjective(value) })),
            h(Field, { label: ' ' }, h(Toggle, { checked: errorsOnly, onChange: setErrorsOnly, label: tr('ledger.errorsOnly') })),
          ),
          selectedRun && selectedRun.hasLedger === false ? h(Banner, { tone: 'warn' }, tr('ledger.missing')) : null,
          error ? h(ErrorBlock, { error, onRetry: () => query() }) : null,
        ),
        stats !== null
          ? h('div', { className: 'ct-card' },
            h('div', { className: 'ct-card-head' }, h('div', { className: 'ct-card-title' }, tr('ledger.statistics'))),
            h('div', { className: 'ct-kpi-grid' },
              h(Kpi, { label: tr('ledger.total'), value: fmtInt(stats.total) }),
              h(Kpi, { label: tr('ledger.scored'), value: fmtInt(stats.scored) }),
              h(Kpi, { label: tr('ledger.crashed'), value: fmtInt(stats.crashed), tone: stats.crashed > 0 ? 'var(--dsw-alias-state-error-primary)' : undefined }),
              h(Kpi, { label: tr('ledger.hetero'), value: stats.hetero_total > 0 ? `${stats.hetero_designs}/${stats.hetero_total} (${(stats.hetero_ratio * 100).toFixed(1)}%)` : '—' }),
            ),
            (stats.best ?? []).length > 0
              ? h('div', { style: { marginTop: 10 } },
                h('div', { className: 'ct-card-title', style: { marginBottom: 4 } }, tr('ledger.bestRows')),
                h('div', { className: 'ct-table-wrap', style: { maxHeight: 240 } },
                  h('table', { className: 'ct-table' },
                    h('thead', null, h('tr', null,
                      h('th', null, tr('table.iteration')),
                      h('th', null, tr('probe.label')),
                      h('th', null, tr('ledger.tool')),
                      h('th', { className: 'num' }, tr('table.objective')),
                      h('th', null, tr('hardware.type')),
                      h('th', { className: 'num' }, tr('hardware.numChips')),
                      h('th', null, tr('probe.fingerprint')),
                    )),
                    h('tbody', null, stats.best.map((row, index) => h('tr', { key: index },
                      h('td', null, row.iteration ?? '—'),
                      h('td', null, row.probe ?? '—'),
                      h('td', null, row.tool ?? '—'),
                      h('td', { className: 'num ct-mono' }, fmtObj(row.objective)),
                      h('td', null, (row.hardware?.types ?? []).join('+') || '—'),
                      h('td', { className: 'num' }, row.hardware?.num_chiplets ?? '—'),
                      h('td', { className: 'ct-mono', style: { fontSize: 11 } }, row.fingerprint ?? '—'),
                    ))),
                  ),
                ),
              )
              : null,
          )
          : null,
        mode === 'list'
          ? h('div', { className: 'ct-card' },
            h('div', { className: 'ct-card-head' },
              h('div', { className: 'ct-card-title' }, `${tr('ledger.designs')} · ${fmtInt(total)}`),
              h('div', { className: 'ct-card-actions' }, h(Pill, null, `${rows.length} / ${fmtInt(total)}`)),
            ),
            rows.length === 0
              ? h(Empty, { text: tr('ledger.empty') })
              : h('div', { className: 'ct-table-wrap', style: { maxHeight: 460 } },
                h('table', { className: 'ct-table' },
                  h('thead', null, h('tr', null,
                    h('th', null, tr('table.iteration')),
                    h('th', null, tr('probe.label')),
                    h('th', null, tr('ledger.tool')),
                    h('th', { className: 'num' }, tr('table.objective')),
                    h('th', null, tr('probe.error')),
                    h('th', null, tr('ledger.fingerprint')),
                    h('th', null, tr('ledger.configHash')),
                  )),
                  h('tbody', null, rows.map((row, index) => h('tr', {
                    key: `${row.fingerprint ?? index}-${index}`,
                    className: 'clickable',
                    onClick: () => openDesign(row),
                  },
                    h('td', null, row.iteration ?? '—'),
                    h('td', null, row.probe ?? '—'),
                    h('td', null, row.tool ?? '—'),
                    h('td', { className: 'num ct-mono' }, fmtObj(row.objective)),
                    h('td', { className: 'clip', title: row.error ?? '' }, row.has_error ? h(Pill, { tone: 'fail' }, 'error') : ''),
                    h('td', { className: 'ct-mono', style: { fontSize: 11 } }, row.fingerprint ?? '—'),
                    h('td', { className: 'ct-mono', style: { fontSize: 11 } }, row.config_hash ?? '—'),
                  ))),
                ),
              ),
          )
          : null,
        design !== null
          ? h('div', { className: 'ct-card' },
            h('div', { className: 'ct-card-head' },
              h('div', { className: 'ct-card-title' }, tr('ledger.selectedDesign')),
              h('div', { className: 'ct-card-actions' },
                design.objective != null ? h(Pill, { tone: 'run' }, fmtObj(design.objective)) : null,
                design.fingerprint ? h(Pill, { className: 'ct-mono' }, design.fingerprint) : null,
                h(Button, { size: 'sm', variant: 'ghost', onClick: () => setDesign(null) }, tr('common.close')),
              ),
            ),
            design.hardware ? h(ChipGrid, { hardware: design.hardware, tr }) : h(Empty, { text: '—' }),
            design.metrics
              ? h('div', { className: 'ct-kpi-grid', style: { marginTop: 12 } },
                h(Kpi, { label: 'latency', value: fmtObj(design.metrics.latency) }),
                h(Kpi, { label: 'energy', value: fmtObj(design.metrics.energy) }),
                h(Kpi, { label: 'mc', value: fmtNum(design.metrics.mc, 3) }),
                h(Kpi, { label: 'objective', value: fmtObj(design.metrics.objective) }),
              )
              : null,
            h('details', { className: 'ct-details' },
              h('summary', null, tr('ledger.detail')),
              h('pre', { className: 'ct-log inline' }, JSON.stringify(design, null, 2)),
            ),
          )
          : null,
      )
    }

    // ---------------------------------------------------------------------
    // Settings tab
    // ---------------------------------------------------------------------
    function SettingsTab({ api, settings, tr, onToast, onSaved, jobActive }) {
      const [form, setForm] = useState({
        projectRoot: '', pythonPath: '', llmConfig: '', llmProfile: '', llmTemperature: 0.2, pollMs: 2500,
      })
      const [saving, setSaving] = useState(false)
      const [error, setError] = useState(null)

      useEffect(() => {
        if (!settings) return
        setForm({
          projectRoot: settings.projectRoot ?? '',
          pythonPath: settings.pythonPath ?? '',
          llmConfig: settings.llmConfig ?? '',
          llmProfile: settings.llmProfile ?? '',
          llmTemperature: settings.llmTemperature ?? 0.2,
          pollMs: settings.pollMs ?? 2500,
        })
      }, [settings])

      const set = (key, value) => setForm(current => ({ ...current, [key]: value }))
      const save = async () => {
        setSaving(true)
        setError(null)
        try {
          const next = await api.saveSettings({
            projectRoot: form.projectRoot,
            pythonPath: form.pythonPath,
            llmConfig: form.llmConfig,
            llmProfile: form.llmProfile,
            llmTemperature: Number(form.llmTemperature),
            pollMs: Number(form.pollMs),
          })
          onSaved?.(next)
          onToast?.({ tone: 'ok', text: tr('toast.saved') })
        } catch (err) {
          setError(err)
        } finally {
          setSaving(false)
        }
      }

      const paths = settings?.paths ?? {}
      return h('div', null,
        error ? h(ErrorBlock, { error }) : null,
        h('div', { className: 'ct-card' },
          h('div', { className: 'ct-card-head' },
            h('div', { className: 'ct-card-title' }, tr('settings.title')),
            h('div', { className: 'ct-card-actions' },
              h(Button, { size: 'sm', variant: 'primary', onClick: save, disabled: saving || jobActive }, saving ? tr('common.saving') : tr('settings.save')),
            ),
          ),
          h('div', { className: 'ct-form-grid' },
            h(Field, { label: tr('settings.projectRoot'), hint: 'cube_v4 的绝对路径' }, h(TextInput, { value: form.projectRoot, onChange: value => set('projectRoot', value) })),
            h(Field, { label: tr('settings.pythonPath'), hint: '项目使用的 python.exe' }, h(TextInput, { value: form.pythonPath, onChange: value => set('pythonPath', value) })),
            h(Field, { label: tr('settings.llmConfig') }, h(TextInput, { value: form.llmConfig, onChange: value => set('llmConfig', value) })),
            h(Field, { label: tr('settings.llmProfile') }, h(TextInput, { value: form.llmProfile, onChange: value => set('llmProfile', value) })),
            h(Field, { label: tr('settings.llmTemperature') }, h(NumberInput, { value: form.llmTemperature, min: 0, max: 2, step: 0.1, onChange: value => set('llmTemperature', value) })),
            h(Field, { label: tr('settings.pollMs') }, h(NumberInput, { value: form.pollMs, min: 1000, max: 10000, step: 500, onChange: value => set('pollMs', value) })),
          ),
          jobActive ? h('div', { style: { marginTop: 10 } }, h(Banner, { tone: 'warn' }, '实验运行中不能改路径设置。')) : null,
          h('div', { className: 'ct-muted', style: { marginTop: 8, fontSize: 11.5 } }, tr('settings.hint')),
        ),
        h('div', { className: 'ct-card' },
          h('div', { className: 'ct-card-head' }, h('div', { className: 'ct-card-title' }, tr('settings.paths'))),
          h('div', { className: 'ct-table-wrap', style: { maxHeight: 260 } },
            h('table', { className: 'ct-table' },
              h('tbody', null, Object.entries(paths).map(([key, value]) => h('tr', { key },
                h('td', { className: 'nowrap' }, key),
                h('td', { className: 'ct-mono', style: { fontSize: 11, wordBreak: 'break-all' } }, String(value ?? '—')),
              ))),
            ),
          ),
        ),
      )
    }

    // ---------------------------------------------------------------------
    // Locale helper
    // ---------------------------------------------------------------------
    function makeTr(locale) {
      let bound = null
      try {
        if (locale !== null && locale !== undefined && typeof locale.bind === 'function') bound = locale.bind('chipletTuner')
      } catch { /* fallback below */ }
      return (key) => {
        if (bound !== null) {
          try {
            const value = bound(key)
            if (typeof value === 'string' && value !== key) return value
          } catch { /* fallback below */ }
        }
        let id = 'zh'
        try {
          id = locale?.getSnapshot?.().locale ?? locale?.getLocale?.().locale ?? 'zh'
        } catch { /* default zh */ }
        const dict = DICT[id] ?? DICT.zh
        return dict[key] ?? DICT.zh[key] ?? key
      }
    }

    // ---------------------------------------------------------------------
    // Page
    // ---------------------------------------------------------------------
    const ReactComponent = (typeof React.Component === 'function')
      ? React.Component
      : class {
        constructor(props) {
          this.props = props
          this.state = {}
        }

        setState(next) {
          this.state = { ...this.state, ...next }
        }

        render() {
          return this.props?.children ?? null
        }
      }

    class PanelBoundary extends ReactComponent {
      constructor(props) {
        super(props)
        this.state = { error: null }
        this.reset = this.reset.bind(this)
      }

      static getDerivedStateFromError(error) {
        return { error }
      }

      componentDidCatch(error, info) {
        try { console.error('[chiplet-tuner] panel render failed', error, info) } catch { /* ignore */ }
      }

      reset() {
        this.setState({ error: null })
      }

      render() {
        if (this.state.error !== null && this.state.error !== undefined) {
          return h('div', { className: 'ct-root' },
            h('div', { className: 'ct-body' },
              h('div', { className: 'ct-banner ct-banner-fail' },
                h('div', { className: 'ct-row' },
                  h('span', { style: { flex: 1 } }, `面板渲染出错 / Panel render failed: ${String(this.state.error?.message ?? this.state.error)}`),
                  h('button', { className: 'ct-btn ct-btn-sm', onClick: this.reset }, '重试 / Retry'),
                ),
              ),
            ),
          )
        }
        return this.props.children
      }
    }

    function Page({ api, locale }) {
      const [version, setVersion] = useState(0)
      const [tab, setTab] = useState('run')
      const [bootstrap, setBootstrap] = useState(null)
      const [status, setStatus] = useState(null)
      const [runs, setRuns] = useState([])
      const [runsLoading, setRunsLoading] = useState(false)
      const [bootError, setBootError] = useState(null)
      const [booting, setBooting] = useState(true)
      const [toast, setToast] = useState(null)

      useEffect(() => {
        if (!locale || typeof locale.subscribe !== 'function') return undefined
        let off = null
        try { off = locale.subscribe(() => setVersion(value => value + 1)) } catch { /* ignore */ }
        return () => { try { off?.() } catch { /* ignore */ } }
      }, [locale])

      const tr = useMemo(() => makeTr(locale), [locale, version])

      useEffect(() => {
        if (!toast) return undefined
        const id = setTimeout(() => setToast(null), 4500)
        return () => clearTimeout(id)
      }, [toast])

      const refreshRuns = useCallback(async (force = false) => {
        setRunsLoading(true)
        try {
          const value = await api.runs(force)
          setRuns(value.runs ?? [])
        } catch (error) {
          setToast({ tone: 'error', text: String(error.message ?? error) })
        } finally {
          setRunsLoading(false)
        }
      }, [api])

      const refreshStatus = useCallback(async () => {
        try {
          const value = await api.status()
          setStatus(value)
        } catch (error) {
          setToast({ tone: 'error', text: String(error.message ?? error) })
        }
      }, [api])

      useEffect(() => {
        let cancelled = false
        setBooting(true)
        api.bootstrap()
          .then((value) => {
            if (cancelled) return
            setBootstrap(value)
            setStatus({ env: value.env, zigzag: value.zigzag, job: value.job, now: value.now })
            setBootError(null)
          })
          .catch((error) => { if (!cancelled) setBootError(error) })
          .finally(() => { if (!cancelled) setBooting(false) })
        void refreshRuns(true)
        return () => { cancelled = true }
      }, [api, refreshRuns])

      const pollMs = bootstrap?.settings?.pollMs ?? 2500
      useEffect(() => {
        let cancelled = false
        const tick = async () => {
          try {
            const value = await api.status()
            if (!cancelled) setStatus(value)
          } catch { /* transient */ }
        }
        void tick()
        const id = setInterval(tick, pollMs)
        return () => { cancelled = true; clearInterval(id) }
      }, [api, pollMs])

      const jobStatus = status?.job?.job?.status
      const jobId = status?.job?.job?.id
      useEffect(() => {
        if (jobStatus === 'done' || jobStatus === 'failed' || jobStatus === 'stopped') {
          void refreshRuns(true)
        }
      }, [jobStatus, jobId, refreshRuns])

      const env = status?.env ?? bootstrap?.env ?? null
      const zigzag = status?.zigzag ?? bootstrap?.zigzag ?? null
      const job = status?.job?.job ?? null
      const settings = bootstrap?.settings ?? null
      const jobActive = jobIsActive(job)
      const envTone = env === null ? 'idle' : env.ok ? 'ok' : 'fail'
      const zigzagTone = zigzag?.listening ? 'ok' : 'warn'
      const jobTone = job === null ? 'idle' : job.status === 'running' ? 'run' : statusTone(job.status)
      const projectName = settings?.paths?.projectRoot ? String(settings.paths.projectRoot).split(/[\\/]/).filter(Boolean).pop() : '—'

      const onSaved = (next) => {
        setBootstrap(current => (current === null ? current : { ...current, settings: { ...current.settings, ...next } }))
        void refreshStatus()
        void refreshRuns(true)
      }

      const body = booting && bootstrap === null
        ? h(Empty, { text: tr('common.loading') })
        : tab === 'run'
          ? h(RunTab, { api, status, bootstrap, runs, tr, onToast: setToast, onRefreshStatus: refreshStatus })
          : tab === 'results'
            ? h(ResultsTab, { api, runs, runsLoading, status, tr, onToast: setToast, onRefreshRuns: refreshRuns })
            : tab === 'compare'
              ? h(CompareTab, { api, runs, tr, onToast: setToast })
              : tab === 'ledger'
                ? h(LedgerTab, { api, runs, tr, onToast: setToast })
                : h(SettingsTab, { api, settings, tr, onToast: setToast, onSaved, jobActive })

      return h('div', { className: 'ct-root' },
        h('div', { className: 'ct-top' },
          h('div', { className: 'ct-head' },
            h('div', null,
              h('div', { className: 'ct-title' }, tr('app.title')),
              h('div', { className: 'ct-sub' }, tr('app.subtitle')),
            ),
            h('div', { className: 'ct-head-actions' },
              h(Button, {
                size: 'sm', variant: 'ghost',
                onClick: async () => { await refreshStatus(); await refreshRuns(true) },
                title: tr('common.refresh'),
              }, h(Glyph, { name: 'refresh', size: 13 }), tr('common.refresh')),
            ),
          ),
          h('div', { className: 'ct-pills' },
            h(Pill, { title: settings?.paths?.projectRoot }, `${tr('header.project')}: ${projectName}`),
            h(Pill, { tone: envTone }, env === null ? tr('common.unknown') : env.ok ? tr('header.envOk') : `${tr('header.envFail')} (${env.failed})`),
            h(Pill, { tone: zigzagTone }, zigzag?.listening ? `${tr('header.zigzagOnline')}${zigzag.pid ? ` · pid ${zigzag.pid}` : ''}` : tr('header.zigzagOffline')),
            h(Pill, { tone: jobTone }, job === null ? tr('header.jobIdle') : `${job.kind === 'five' ? 'five-arm' : 'single'} · ${job.status}`),
          ),
          h(Tabs, {
            active: tab,
            onChange: setTab,
            tabs: [
              { id: 'run', label: tr('tabs.run') },
              { id: 'results', label: tr('tabs.results') },
              { id: 'compare', label: tr('tabs.compare') },
              { id: 'ledger', label: tr('tabs.ledger') },
              { id: 'settings', label: tr('tabs.settings') },
            ],
          }),
        ),
        h('div', { className: 'ct-body' },
          bootError ? h(ErrorBlock, { error: bootError, onRetry: () => window.location.reload() }) : null,
          body,
        ),
        h(Toast, { toast, onClose: () => setToast(null) }),
      )
    }

    // ---------------------------------------------------------------------
    // Panel icon
    // ---------------------------------------------------------------------
    function PanelIcon({ size = 18, active = false }) {
      const stroke = active ? 'var(--dsw-alias-brand-primary)' : 'currentColor'
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: false,
      },
        h('rect', { x: 4, y: 4, width: 16, height: 16, rx: 3.2 }),
        h('path', { d: 'M9 4v3M15 4v3M9 17v3M15 17v3M4 9h3M4 15h3M17 9h3M17 15h3' }),
        h('path', { d: 'M9 12h6M12 9v6', strokeWidth: 1.5 }),
      )
    }

    // ---------------------------------------------------------------------
    // Client entry
    // ---------------------------------------------------------------------
    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const locale = (() => {
          try { return ctx.get('locale') ?? ctx.locale ?? null } catch { return ctx.locale ?? null }
        })()

        if (locale !== null && locale !== undefined && typeof locale.register === 'function') {
          ctx.effect(() => {
            try {
              return locale.register('chipletTuner', { zh: DICT.zh, en: DICT.en })
            } catch {
              const disposers = []
              try { disposers.push(locale.register('chipletTuner', 'zh', DICT.zh)) } catch { /* ignore */ }
              try { disposers.push(locale.register('chipletTuner', 'en', DICT.en)) } catch { /* ignore */ }
              return () => {
                for (const dispose of disposers) { try { dispose() } catch { /* ignore */ } }
              }
            }
          }, 'chiplet-tuner: locale')
        }

        const insertStyles = () => {
          if (typeof styles !== 'undefined' && styles !== null && typeof styles.insert === 'function') {
            return styles.insert(CSS)
          }
          const element = document.createElement('style')
          element.setAttribute('data-chiplet-tuner', '')
          element.textContent = CSS
          document.head.appendChild(element)
          return () => element.remove()
        }
        ctx.effect(insertStyles, 'chiplet-tuner: styles')

        const api = createApi()
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: 'chiplet-tuner',
          order: 5,
          label: () => makeTr(locale)('nav.label'),
        }, PanelIcon))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'chiplet-tuner',
        }, () => h(PanelBoundary, null, h(Page, { api, locale }))))
      },
    }
  },
})


