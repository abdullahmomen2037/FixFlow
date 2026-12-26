import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { listChecklist, setChecklistTicked } from "./workApi";
import type { ChecklistItem } from "./workApi";

export function ChecklistPanel({ jobId, who, canTick }: { jobId: string; who: string; canTick: boolean }) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const query = useQuery({ queryFn: () => listChecklist(jobId), queryKey: ["checklist", jobId] });
  const items = query.data ?? [];

  async function toggle(item: ChecklistItem) {
    if (!canTick) return;
    await setChecklistTicked(item, !item.ticked, who);
    void queryClient.invalidateQueries({ queryKey: ["checklist", jobId] });
  }

  return (
    <div className="ff-checklist">
      {items.map((item) => (
        <label key={item.itemId} className="ff-checkrow">
          <input type="checkbox" checked={Boolean(item.ticked)} disabled={!canTick} onChange={() => void toggle(item)} />
          <span className={item.ticked ? "is-done" : ""}>{item.label}</span>
          {item.ticked && item.tickedByName ? <span className="muted ff-check-by">{item.tickedByName}</span> : null}
        </label>
      ))}
    </div>
  );
}

export function useChecklistComplete(jobId: string): { items: ChecklistItem[]; allTicked: boolean; loading: boolean } {
  const query = useQuery({ queryFn: () => listChecklist(jobId), queryKey: ["checklist", jobId] });
  const items = query.data ?? [];
  return { items, allTicked: items.length > 0 && items.every((item) => item.ticked), loading: query.isLoading };
}
