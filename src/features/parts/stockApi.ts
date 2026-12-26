import { collection, assertAcknowledged } from "../../lib/blocks/data";
import { updatePart } from "./partsApi";

const stockChanges = collection("StockChange", ["partId", "delta", "reason", "changedByName"]);

/** Record a stock movement for a part: writes a StockChange row and moves the part's stock count by delta. */
export async function recordStockChange(params: {
  partId: string;
  previousCount: number;
  delta: number;
  reason: string;
  changedByName: string;
}): Promise<void> {
  assertAcknowledged(
    await stockChanges.create({
      partId: params.partId,
      delta: params.delta,
      reason: params.reason,
      changedByName: params.changedByName
    }),
    "Saving the stock change"
  );
  await updatePart(params.partId, { stockCount: params.previousCount + params.delta });
}
