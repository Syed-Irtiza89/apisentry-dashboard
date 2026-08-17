import { Server } from 'lucide-react'
import type { MiddlewareNode, NodeStatus } from '../simulator'
import { Panel } from './Panel'

type NodeHealthProps = {
  nodes: readonly MiddlewareNode[]
}

function statusColor(status: NodeStatus): string {
  if (status === 'healthy') return 'bg-[#5dff9f] shadow-[0_0_8px_#5dff9f]'
  if (status === 'degraded') return 'bg-[#ffb020] shadow-[0_0_8px_#ffb020]'
  return 'bg-[#ff4d6d] shadow-[0_0_8px_#ff4d6d]'
}

function statusLabel(status: NodeStatus): string {
  if (status === 'healthy') return 'text-[#5dff9f]'
  if (status === 'degraded') return 'text-[#ffb020]'
  return 'text-[#ff4d6d]'
}

export function NodeHealth({ nodes }: NodeHealthProps) {
  return (
    <Panel title="Middleware nodes" action={<span className="font-mono text-[10px] text-[#5c6578]">3 edges</span>}>
      <ul className="space-y-2">
        {nodes.map((node) => (
          <li key={node.id} className="rounded border border-[#1c2230] bg-[#090b10] px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full ${statusColor(node.status)}`} />
                <Server className="h-3.5 w-3.5 text-[#8b93a7]" />
                <div>
                  <p className="font-mono text-[12px] text-[#e8edf6]">{node.label}</p>
                  <p className="font-mono text-[10px] text-[#5c6578]">{node.region}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${statusLabel(node.status)}`}>
                  {node.status}
                </p>
                <p className="font-mono text-[10px] text-[#8b93a7]">{node.rps.toFixed(1)} rps</p>
              </div>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded bg-[#1c2230]">
              <div
                className={`h-full ${node.status === 'healthy' ? 'bg-[#5dff9f]' : node.status === 'degraded' ? 'bg-[#ffb020]' : 'bg-[#ff4d6d]'}`}
                style={{ width: `${node.loadPct}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
