"use client";

import { useEffect, useMemo, useState, type ComponentType } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { RotateCcwIcon, ZapIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

import type { BoardColumn, WorkflowRule } from "./data";

type StageNodeData = {
  column: BoardColumn;
  itemCount: number;
  rules: WorkflowRule[];
  isSelected: boolean;
};

type LaneLabelData = {
  title: string;
  subtitle: string;
  tone: "teal" | "blue";
};

function StageNode({ data }: NodeProps<Node<StageNodeData>>) {
  const { column, itemCount, rules, isSelected } = data;
  const activeRules = rules.filter((r) => r.enabled);
  const isAppointment = column.group === "appointment";

  return (
    <div
      className={cn(
        "bg-card text-card-foreground w-44 overflow-hidden rounded-xl border shadow-sm transition-all",
        isSelected
          ? "border-primary ring-2 ring-primary/25"
          : "border-border hover:border-foreground/30"
      )}
    >
      <div className={cn("h-1 w-full", column.dot)} />

      <Handle
        type="target"
        position={Position.Left}
        className="!bg-muted-foreground !size-3 !border-2 !border-background"
      />

      <div className="space-y-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className={cn("size-2.5 shrink-0 rounded-full", column.dot)} />
            <span className="truncate text-sm font-semibold">
              {column.name}
            </span>
          </div>
          <Badge variant="secondary" className="h-5 shrink-0 px-1.5 text-[11px] tabular-nums">
            {itemCount}
            {column.maxWip ? `/${column.maxWip}` : ""}
          </Badge>
        </div>

        <div className="flex items-center justify-between gap-1.5">
          <Badge
            variant="outline"
            className={cn(
              "h-4 px-1.5 text-[9px] font-semibold uppercase",
              isAppointment
                ? "border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300"
                : "border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300"
            )}
          >
            {isAppointment ? "Appointment" : "Order"}
          </Badge>
          {activeRules.length > 0 && (
            <span className="flex items-center gap-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400">
              <ZapIcon className="size-3" />
              {activeRules.length} rule{activeRules.length === 1 ? "" : "s"}
            </span>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!bg-primary !size-3 !border-2 !border-background"
      />
    </div>
  );
}

function LaneLabelNode({ data }: NodeProps<Node<LaneLabelData>>) {
  return (
    <div className="pointer-events-none flex items-center gap-2 select-none">
      <span
        className={cn(
          "inline-block h-4 w-1 rounded-full",
          data.tone === "teal" ? "bg-teal-500" : "bg-blue-600"
        )}
      />
      <span className="text-xs font-semibold tracking-wide uppercase">
        {data.title}
      </span>
      <span className="text-muted-foreground text-[11px]">{data.subtitle}</span>
    </div>
  );
}

const nodeTypes: NodeTypes = {
  stage: StageNode as unknown as ComponentType<NodeProps>,
  laneLabel: LaneLabelNode as unknown as ComponentType<NodeProps>,
};

function computeInitialPosition(
  col: BoardColumn,
  groupIndex: number
): { x: number; y: number } {
  const presets: Record<string, { x: number; y: number }> = {
    requested: { x: 20, y: 55 },
    confirmed: { x: 245, y: 55 },
    converted: { x: 470, y: 55 },
    cancelled: { x: 245, y: 165 },
    expired: { x: 470, y: 165 },
    open: { x: 20, y: 310 },
    wip: { x: 245, y: 310 },
    ready: { x: 470, y: 310 },
    payment_due: { x: 695, y: 310 },
    completed: { x: 920, y: 310 },
  };
  if (presets[col.id]) return presets[col.id];
  return {
    x: 20 + groupIndex * 225,
    y: col.group === "appointment" ? 55 : 310,
  };
}

export function WorkflowFlow({
  columns,
  transitions,
  rules,
  itemCounts,
  enforceTransitions,
  onToggleEnforce,
  onToggleTransition,
  onSelectStage,
  selectedStageId,
  className,
}: {
  columns: BoardColumn[];
  transitions: Record<string, string[]>;
  rules: WorkflowRule[];
  itemCounts: Record<string, number>;
  enforceTransitions: boolean;
  onToggleEnforce: (checked: boolean) => void;
  onToggleTransition: (fromId: string, toId: string, allowed: boolean) => void;
  onSelectStage?: (stageId: string) => void;
  selectedStageId?: string;
  className?: string;
}) {
  const [layoutVersion, setLayoutVersion] = useState(0);

  const computedNodes = useMemo<Node[]>(() => {
    const labels: Node<LaneLabelData>[] = [
      {
        id: "__lane-appointment",
        type: "laneLabel",
        position: { x: 20, y: 15 },
        draggable: false,
        selectable: false,
        connectable: false,
        data: {
          title: "1. Appointment Pipeline",
          subtitle: "Booking & confirmation",
          tone: "teal",
        },
      },
      {
        id: "__lane-order",
        type: "laneLabel",
        position: { x: 20, y: 270 },
        draggable: false,
        selectable: false,
        connectable: false,
        data: {
          title: "2. Repair Order Pipeline",
          subtitle: "Bay work, billing & completion",
          tone: "blue",
        },
      },
    ];

    let aptIdx = 0;
    let ordIdx = 0;
    const stageNodes: Node<StageNodeData>[] = columns.map((col) => {
      const idx = col.group === "appointment" ? aptIdx++ : ordIdx++;
      return {
        id: col.id,
        type: "stage",
        position: computeInitialPosition(col, idx),
        data: {
          column: col,
          itemCount: itemCounts[col.id] ?? 0,
          rules: rules.filter((r) => r.triggerStageId === col.id),
          isSelected: selectedStageId === col.id,
        },
      };
    });

    return [...labels, ...stageNodes];
  }, [columns, itemCounts, rules, selectedStageId]);

  const computedEdges = useMemo<Edge[]>(() => {
    const colMap = new Map(columns.map((c) => [c.id, c]));
    const list: Edge[] = [];
    for (const [fromId, targets] of Object.entries(transitions)) {
      const fromCol = colMap.get(fromId);
      if (!fromCol) continue;
      for (const toId of targets) {
        const toCol = colMap.get(toId);
        if (!toCol) continue;
        const isHandoff =
          fromCol.group === "appointment" && toCol.group === "order";
        list.push({
          id: `${fromId}->${toId}`,
          source: fromId,
          target: toId,
          type: "smoothstep",
          animated: isHandoff,
          label: isHandoff ? "Convert" : undefined,
          labelStyle: { fontSize: 10, fontWeight: 600, fill: "#0f766e" },
          labelBgStyle: { fill: "#ffffff", fillOpacity: 0.92 },
          labelBgPadding: [4, 2] as [number, number],
          labelBgBorderRadius: 4,
          style: {
            strokeWidth: isHandoff ? 2.2 : 1.5,
            stroke: isHandoff ? "#0d9488" : "#94a3b8",
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 14,
            height: 14,
            color: isHandoff ? "#0d9488" : "#94a3b8",
          },
        });
      }
    }
    return list;
  }, [columns, transitions]);

  const [nodes, setNodes, onNodesChange] = useNodesState(computedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(computedEdges);

  useEffect(() => {
    setNodes((prev) =>
      computedNodes.map((next) => {
        const existing = prev.find((p) => p.id === next.id);
        return existing && layoutVersion === 0
          ? { ...next, position: existing.position }
          : next;
      })
    );
  }, [computedNodes, layoutVersion, setNodes]);

  useEffect(() => {
    setEdges(computedEdges);
  }, [computedEdges, setEdges]);

  const handleConnect = (connection: Connection) => {
    if (!connection.source || !connection.target) return;
    if (connection.source === connection.target) return;
    onToggleTransition(connection.source, connection.target, true);
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/20 px-3 py-2">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold">Visual Workflow</span>
          <span className="text-muted-foreground hidden sm:inline">
            Drag handles to connect · Click an edge to remove · Click a node to
            inspect
          </span>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <span>Enforce transitions</span>
            <Switch
              checked={enforceTransitions}
              onCheckedChange={onToggleEnforce}
            />
          </label>
          <Button
            size="xs"
            variant="outline"
            onClick={() => setLayoutVersion((v) => v + 1)}
          >
            <RotateCcwIcon className="size-3" />
            Reset layout
          </Button>
        </div>
      </div>

      <div className="h-[480px] w-full overflow-hidden rounded-xl border bg-muted/20">
        <ReactFlow
          className="!bg-muted/20"
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={handleConnect}
          onNodeClick={(_, node) => {
            if (!node.id.startsWith("__lane")) onSelectStage?.(node.id);
          }}
          onEdgeClick={(_, edge) =>
            onToggleTransition(edge.source, edge.target, false)
          }
          minZoom={0.5}
          maxZoom={1.5}
          fitView
          fitViewOptions={{ padding: 0.1 }}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={16}
            size={1}
            color="#cbd5e1"
          />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}
