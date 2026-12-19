import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { exists, httpError, portListening, runCommand } from './util.js'

function check(id, label, status, detail, hint = null) {
  return { id, label, status, detail, hint }
}

/**
 * One bounded environment probe for the project. The Python import check is the
 * only expensive step, so callers cache the result.
 */
export async function checkEnvironment(service) {
  const settings = service.settings
  const paths = service.paths
  const checks = []

  const rootStat = await fsp.stat(paths.projectRoot).catch(() => null)
  if (rootStat === null || !rootStat.isDirectory()) {
    checks.push(check('project', '项目根目录', 'fail', paths.projectRoot, '在“设置”页改成 cube_v4 的绝对路径'))
  } else {
    checks.push(check('project', '项目根目录', 'ok', paths.projectRoot))
  }

  const mainExists = await exists(paths.mainPy)
  checks.push(mainExists
    ? check('main', 'main.py', 'ok', paths.mainPy)
    : check('main', 'main.py', 'fail', `缺少 ${paths.mainPy}`, '确认项目根目录指向 experiments/cube_v4'))

  const pythonExists = await exists(settings.pythonPath)
  let pythonVersion = null
  if (!pythonExists) {
    checks.push(check('python', 'Python', 'fail', `缺少 ${settings.pythonPath}`, '在“设置”页改成可用的 python.exe'))
  } else {
    const result = await runCommand(
      [settings.pythonPath, '-X', 'utf8', '-c', 'import sys,numpy; print(sys.version.split()[0], numpy.__version__)'],
      { cwd: paths.projectRoot, timeoutMs: 25_000, maxBytes: 64 * 1024 },
    )
    if (result.timedOut) {
      checks.push(check('python', 'Python', 'fail', 'python -c 检查超时', '确认 python.exe 能正常启动'))
    } else if (result.code !== 0) {
      checks.push(check('python', 'Python', 'fail', (result.stderr || result.stdout).trim().slice(-400), '检查 numpy 是否安装在这套 Python 下'))
    } else {
      pythonVersion = result.stdout.trim()
      checks.push(check('python', 'Python', 'ok', `${settings.pythonPath} · ${pythonVersion}`))
    }

    const optuna = await runCommand(
      [settings.pythonPath, '-X', 'utf8', '-c', 'import optuna; print(optuna.__version__)'],
      { cwd: paths.projectRoot, timeoutMs: 25_000, maxBytes: 64 * 1024 },
    )
    if (optuna.code === 0 && !optuna.timedOut) {
      checks.push(check('optuna', 'optuna', 'ok', `optuna ${optuna.stdout.trim()}`))
    } else {
      checks.push(check('optuna', 'optuna', 'warn', '未安装', 'tool3 / mixed 的 TPE 需要它；在项目 Python 下 pip install optuna'))
    }

    const dependencyCode = [
      'import importlib.metadata as md, importlib.util as iu',
      'dists = ["numpy","langgraph","langgraph-checkpoint-sqlite","openai","onnx","optuna","sentence-transformers"]',
      'for name in dists:',
      '    try:',
      '        print("dist:" + name + "=" + md.version(name))',
      '    except Exception:',
      '        print("dist:" + name + "=MISSING")',
      'print("mod:zigzag=" + ("ok" if iu.find_spec("zigzag") is not None else "MISSING"))',
    ].join('\n')
    const dependencies = await runCommand(
      [settings.pythonPath, '-X', 'utf8', '-c', dependencyCode],
      { cwd: paths.projectRoot, timeoutMs: 30_000, maxBytes: 128 * 1024 },
    )
    if (dependencies.timedOut || dependencies.code !== 0) {
      checks.push(check('deps', '项目依赖', 'fail', '依赖检查失败', '确认 python.exe 能正常运行 importlib'))
    } else {
      const installed = []
      const missing = []
      for (const line of dependencies.stdout.split(/\r?\n/)) {
        const match = /^(?:dist|mod):([^=]+)=(.*)$/.exec(line.trim())
        if (match === null) continue
        if (match[2] === 'MISSING') missing.push(match[1])
        else installed.push(`${match[1]} ${match[2]}`)
      }
      const core = ['numpy', 'langgraph', 'langgraph-checkpoint-sqlite', 'openai']
      const coreMissing = missing.filter(name => core.includes(name))
      const optionalMissing = missing.filter(name => !core.includes(name))
      if (coreMissing.length > 0) {
        checks.push(check(
          'deps',
          '项目依赖',
          'fail',
          `缺少核心依赖: ${coreMissing.join(', ')}`,
          '在项目 Python 下: pip install -r requirements.txt',
        ))
      } else if (optionalMissing.length > 0) {
        checks.push(check(
          'deps',
          '项目依赖',
          'warn',
          `缺少可选/工具依赖: ${optionalMissing.join(', ')}`,
          'tool3/mixed 需要 optuna；ZigZag 需要 onnx 与 zigzag；可运行: pip install optuna onnx',
        ))
      } else {
        checks.push(check('deps', '项目依赖', 'ok', installed.join(' · ')))
      }
    }
  }

  const compassExists = await exists(paths.compassExe)
  checks.push(compassExists
    ? check('compass', 'compass.exe', 'ok', paths.compassExe)
    : check('compass', 'compass.exe', 'fail', `缺少 ${paths.compassExe}`, '先构建 Compass，或改用 simulator=generic-files'))

  const zigzagScriptExists = await exists(paths.zigzagPy)
  checks.push(zigzagScriptExists
    ? check('zigzag-script', 'ZigZag 脚本', 'ok', paths.zigzagPy)
    : check('zigzag-script', 'ZigZag 脚本', 'fail', `缺少 ${paths.zigzagPy}`, '确认 Compass/zigzag_call/zigzag_call.py 存在'))

  const zigzagOnline = await portListening(18888)
  checks.push(zigzagOnline
    ? check('zigzag-port', 'ZigZag 端口 18888', 'ok', '正在监听 127.0.0.1:18888')
    : check('zigzag-port', 'ZigZag 端口 18888', 'warn', '未监听', '在“运行”页点“启动 ZigZag”'))

  const llmConfigAbs = path.isAbsolute(settings.llmConfig)
    ? settings.llmConfig
    : path.join(paths.projectRoot, settings.llmConfig)
  const llmExists = await exists(llmConfigAbs)
  checks.push(llmExists
    ? check('llm-config', 'LLM 配置', 'ok', llmConfigAbs)
    : check('llm-config', 'LLM 配置', 'warn', `缺少 ${llmConfigAbs}`, '真实 LLM 跑批需要它；冒烟可勾选 Mock LLM'))

  try {
    await fsp.access(paths.runsDir, fs.constants.W_OK)
    checks.push(check('runs-dir', 'runs 目录', 'ok', paths.runsDir))
  } catch {
    checks.push(check('runs-dir', 'runs 目录', 'warn', `${paths.runsDir} 不可写或不存在`, '第一次运行时项目会创建它'))
  }

  const failed = checks.filter(item => item.status === 'fail').length
  const warned = checks.filter(item => item.status === 'warn').length
  return {
    ok: failed === 0,
    failed,
    warned,
    checkedAt: new Date().toISOString(),
    projectRoot: paths.projectRoot,
    pythonPath: settings.pythonPath,
    pythonVersion,
    checks,
  }
}

/** Reject a start request whose environment cannot run the requested simulator. */
export async function preflightEnvironment(service, spec) {
  if (spec.simulator === 'compass' && !(await exists(service.paths.compassExe))) {
    throw httpError(`compass.exe 不存在: ${service.paths.compassExe}`, 400, 'COMPASS_MISSING')
  }
}
