/**
 * Host half of the Chiplet Tuner console.
 *
 * The Host owns settings, environment checks, run-data reads, the experiment
 * process queue, the ZigZag service, the authenticated JSON routes under
 * `/chiplet-tuner/api`, and the `chiplet_tuner` agent tool. The Client half only
 * renders and polls those routes.
 */
import { registerRoutes } from './src/routes.js'
import { TunerService } from './src/service.js'
import { registerTool } from './src/tool.js'

export const inject = ['webServer', 'tools']

export function apply(ctx) {
  const service = new TunerService(ctx)
  ctx.effect(() => {
    const disposeRoutes = registerRoutes(ctx.webServer, ctx, service)
    const disposeTool = registerTool(ctx.tools, service)
    return () => {
      disposeTool()
      disposeRoutes()
      service.dispose()
    }
  }, 'chiplet-tuner: host')
}
