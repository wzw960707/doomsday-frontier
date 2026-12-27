// Boundary for production integrations. Local play never grants verified purchases or submits public scores.
export interface OnlineGateway {
  authenticate(provider: string): Promise<{ userId: string }>
  profile(): Promise<{ revision: number; state: unknown }>
  start(stage: string): Promise<{ runId: string; seed: number; serverTime: number }>
  finish(
    runId: string,
    inputs: ReadonlyArray<{ frame: number; action: string; value: number[] }>,
  ): Promise<{ revision: number; rewards: unknown }>
  exchange(command: string, sku: string, idempotencyKey: string): Promise<{ revision: number }>
  leaderboard(season: number, mode: string): Promise<ReadonlyArray<{ name: string; score: number }>>
  verifyReceipt(
    order: string,
    receipt: string,
  ): Promise<{ status: 'pending' | 'rejected' | 'verified'; revision: number }>
  publish(events: ReadonlyArray<{ event: string; at: number; detail: string }>): Promise<void>
}
export const online: OnlineGateway | null = null
export const adTest = {
  label: '激励广告测试接口 · 未接入',
  request: async () => ({ completed: false, reason: '没有广告服务商' }),
}
export type VoicePort = (key: string, event: 'deploy' | 'ultimate' | 'victory') => void
export const voice: VoicePort = (key, event) => {
  window.dispatchEvent(new CustomEvent('frontier-voice', { detail: { key, event } }))
}
