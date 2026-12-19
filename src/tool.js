import { httpError } from './util.js'

const ACTIONS = [
  'status',
  'list_runs',
  'get_run',
  'get_round',
  'start_run',
  'stop_run',
  'check_env',
  'start_zigzag',
  'stop_zigzag',
  'compare',
  'ledger',
  'settings',
]

const DESCRIPTION = [
  'Operate the chiplet_tuner project in experiments/cube_v4: environment checks, the ZigZag service,',
  'single-arm and five-arm tuning experiments, run results, objective/probe data, best hardware,',
  'multi-run comparison, and the design ledger. The same operations back the Chiplet Tuner console page.',
  'A real run can take minutes to hours and consumes the machine; call start_run only when the user',
  'explicitly asks to run an experiment. stop_run and stop_zigzag are safe to call when asked.',
  'Use get_run only after list_runs, and prefer get_round for one round of probe details.',
].join(' ')

function parameters() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      action: {
        type: 'string',
        enum: ACTIONS,
        description: 'Operation to perform.',
      },
      run: {
        type: 'string',
        description: 'Run directory name under experiments/cube_v4/runs, for get_run/get_round/ledger.',
      },
      iteration: {
        type: 'integer',
        description: 'Round number for get_round.',
      },
      kind: {
        type: 'string',
        enum: ['single', 'five'],
        description: 'Experiment shape for start_run: one custom run or the fixed five-arm comparison.',
      },
      iterations: {
        type: 'integer',
        description: 'Tuning rounds for start_run (baseline is extra). Default 10.',
      },
      workload: {
        type: 'string',
        enum: ['chunked_prefill', 'decode', 'mixed', 'prefill'],
        description: 'Workload for a single run. Default mixed.',
      },
      dataset: {
        type: 'string',
        enum: ['govreport', 'sharegpt'],
        description: 'Dataset for a single run. Default sharegpt.',
      },
      computeScale: {
        type: 'integer',
        enum: [64, 512, 2048],
        description: 'Compass model scale and target compute budget. Default 512.',
      },
      tools: {
        type: 'string',
        description: 'Strategy tools for a single run: none, tool1, tool2, tool3, or a comma list.',
      },
      initialChipletType: {
        type: 'string',
        enum: ['balanced', 'ws', 'os'],
        description: 'Initial dataflow layout for a single run. Default balanced.',
      },
      simulator: {
        type: 'string',
        enum: ['compass', 'generic-files'],
        description: 'Evaluator for a single run. Default compass.',
      },
      outputDir: {
        type: 'string',
        description: 'Project-relative run directory for a single run, such as runs/gui_tool3_1205_1145.',
      },
      mockLlm: {
        type: 'boolean',
        description: 'For a single run, omit the LLM config and use the mock LLM.',
      },
      resume: {
        type: 'boolean',
        description: 'For a single run, continue from an existing checkpoint instead of starting over.',
      },
      evaluationTimeoutS: {
        type: 'integer',
        description: 'Wall-clock ceiling for one Compass evaluation in seconds.',
      },
      order: {
        type: 'string',
        description: 'Five-arm order, comma list of baseline,tool1,tool2,tool3,mixed.',
      },
      outputPrefix: {
        type: 'string',
        description: 'Five-arm run directory prefix; each arm becomes <prefix>_<arm>.',
      },
      runs: {
        type: 'array',
        items: { type: 'string' },
        description: 'Run names for compare (2 to 8).',
      },
      mode: {
        type: 'string',
        enum: ['list', 'stats', 'design'],
        description: 'Ledger query mode. Default list.',
      },
      limit: {
        type: 'integer',
        description: 'Ledger row limit, 1 to 500. Default 100.',
      },
      offset: {
        type: 'integer',
        description: 'Ledger row offset. Default 0.',
      },
      orderBy: {
        type: 'string',
        enum: ['objective', 'created_at', 'iteration'],
        description: 'Ledger ordering. Default objective (best first).',
      },
      toolFilter: {
        type: 'string',
        description: 'Ledger tool filter, such as tool3.',
      },
      errorsOnly: {
        type: 'boolean',
        description: 'Ledger: only failed designs.',
      },
      minObjective: {
        type: 'number',
        description: 'Ledger objective lower bound.',
      },
      maxObjective: {
        type: 'number',
        description: 'Ledger objective upper bound.',
      },
      fingerprint: {
        type: 'string',
        description: 'Ledger design fingerprint for mode=design.',
      },
      configHash: {
        type: 'string',
        description: 'Ledger config hash for mode=design.',
      },
      force: {
        type: 'boolean',
        description: 'Stop a ZigZag process that this plugin did not start.',
      },
      projectRoot: {
        type: 'string',
        description: 'Settings: absolute cube_v4 project root.',
      },
      pythonPath: {
        type: 'string',
        description: 'Settings: absolute python.exe used by the project.',
      },
      llmConfig: {
        type: 'string',
        description: 'Settings: default LLM config file (project-relative or absolute).',
      },
      llmProfile: {
        type: 'string',
        description: 'Settings: default LLM profile name.',
      },
      llmTemperature: {
        type: 'number',
        description: 'Settings: default LLM temperature, 0 to 2.',
      },
      pollMs: {
        type: 'integer',
        description: 'Settings: page polling interval in milliseconds, 1000 to 10000.',
      },
    },
    required: ['action'],
  }
}

function asObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {}
}

function specFromArgs(args) {
  return {
    kind: args.kind === 'five' ? 'five' : 'single',
    iterations: args.iterations,
    workload: args.workload,
    dataset: args.dataset,
    computeScale: args.computeScale,
    tools: args.tools,
    initialChipletType: args.initialChipletType,
    simulator: args.simulator,
    outputDir: args.outputDir,
    mockLlm: args.mockLlm,
    resume: args.resume,
    evaluationTimeoutS: args.evaluationTimeoutS,
    order: args.order,
    outputPrefix: args.outputPrefix,
  }
}

export function registerTool(tools, service) {
  return tools.register({
    name: 'chiplet_tuner',
    description: DESCRIPTION,
    parameters: parameters(),
    output: {
      schema: { type: 'object', additionalProperties: true },
      render(args, value) {
        const action = typeof args?.action === 'string' ? args.action : 'chiplet_tuner'
        return [{
          type: 'text',
          text: `chiplet_tuner ${action}:\n${JSON.stringify(value, null, 2)}`,
        }]
      },
    },
    presentCall(args) {
      return { card: 'generic', title: `chiplet_tuner · ${args?.action ?? 'status'}`, kind: 'other', rawInput: args }
    },
    async execute(rawArgs) {
      const args = asObject(rawArgs)
      const action = args.action
      switch (action) {
        case 'status': {
          const status = await service.status()
          return {
            env: { ok: status.env.ok, failed: status.env.failed, warned: status.env.warned },
            zigzag: status.zigzag,
            job: status.job,
            now: status.now,
          }
        }
        case 'list_runs': {
          const result = await service.listRuns(true)
          return {
            projectRoot: result.projectRoot,
            count: result.count,
            runs: result.runs.map(run => ({
              name: run.name,
              status: run.status,
              iterations: run.iterations,
              completedRounds: run.completedRounds,
              simulations: run.simulations,
              bestScore: run.bestScore,
              bestScoreText: typeof run.bestScore === 'number' ? run.bestScore.toExponential(3) : null,
              bestIteration: run.bestIteration,
              baseline: run.baseline,
              baselineText: typeof run.baseline === 'number' ? run.baseline.toExponential(3) : null,
              gainPct: run.gainPct,
              gainPctText: typeof run.gainPct === 'number' ? `${run.gainPct.toFixed(2)}%` : null,
              termination: run.termination,
              tools: run.tools,
              updatedAt: run.updatedAt,
              bestHardware: run.bestHardware,
            })),
          }
        }
        case 'get_run': {
          if (typeof args.run !== 'string' || args.run.trim() === '') throw httpError('action=get_run 需要 run', 400, 'MISSING_RUN')
          return await service.getRun(args.run.trim())
        }
        case 'get_round': {
          if (typeof args.run !== 'string' || args.run.trim() === '') throw httpError('action=get_round 需要 run', 400, 'MISSING_RUN')
          return await service.getRound(args.run.trim(), args.iteration)
        }
        case 'start_run': {
          return await service.startJob(specFromArgs(args))
        }
        case 'stop_run': {
          return await service.stopJob()
        }
        case 'check_env': {
          return await service.envCheck(true)
        }
        case 'start_zigzag': {
          return await service.startZigzag()
        }
        case 'stop_zigzag': {
          return await service.stopZigzag(args.force === true)
        }
        case 'compare': {
          if (!Array.isArray(args.runs)) throw httpError('action=compare 需要 runs 数组', 400, 'MISSING_RUNS')
          return await service.compare(args.runs)
        }
        case 'ledger': {
          if (typeof args.run !== 'string' || args.run.trim() === '') throw httpError('action=ledger 需要 run', 400, 'MISSING_RUN')
          return await service.ledger(args.run.trim(), {
            mode: args.mode,
            limit: args.limit,
            offset: args.offset,
            order: args.orderBy,
            iteration: args.iteration,
            tool: args.toolFilter,
            minObjective: args.minObjective,
            maxObjective: args.maxObjective,
            errorsOnly: args.errorsOnly === true,
            fingerprint: args.fingerprint,
            configHash: args.configHash,
          })
        }
        case 'settings': {
          const patch = {}
          for (const key of ['projectRoot', 'pythonPath', 'llmConfig', 'llmProfile', 'llmTemperature', 'pollMs']) {
            if (args[key] !== undefined) patch[key] = args[key]
          }
          if (Object.keys(patch).length > 0) return await service.updateSettings(patch)
          return service.publicSettings()
        }
        default:
          throw httpError(`未知 action: ${String(action)}`, 400, 'BAD_ACTION')
      }
    },
  })
}
