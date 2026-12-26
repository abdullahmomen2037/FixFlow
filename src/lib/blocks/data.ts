import { blocksClient } from "../../lib/blocks/client";

export type GatewayError = { reason: string };

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : undefined;
}

/** A data call can answer 200 and still refuse: the gateway puts the reason in `errors` and the item comes
 *  back null. Throw with the reason so the screen shows that the save failed. */
export function assertAcknowledged(response: unknown, action: string): void {
  const record = asRecord(response);
  if (!record) return;
  const errors = record.errors;
  const errorList = Array.isArray(errors) ? errors : errors ? [errors] : [];
  if (errorList.length > 0) {
    const first = errorList[0];
    const message = typeof first === "string" ? first : typeof asRecord(first)?.message === "string" ? (asRecord(first)!.message as string) : undefined;
    throw new Error(message || `${action} failed.`);
  }
  const data = asRecord(record.data) ?? record;
  const acknowledged = data.acknowledged ?? record.acknowledged;
  if (acknowledged === false) throw new Error(`${action} failed.`);
}

export type Paged<T> = { items: T[]; totalCount: number };

/** Read the list answer under the query's own name (data.getCustomers.items), falling back to the common
 *  shapes the gateway has used. */
export function readList<T>(response: unknown, queryName: string): Paged<T> {
  const record = asRecord(response);
  const data = asRecord(record?.data);
  const direct = asRecord(data?.[queryName]) ?? asRecord(record?.[queryName]);
  const items = (direct?.items ?? data?.items ?? record?.items ?? []) as T[];
  const totalCount = Number(direct?.totalCount ?? data?.totalCount ?? record?.totalCount ?? items.length);
  return { items: Array.isArray(items) ? items : [], totalCount: Number.isFinite(totalCount) ? totalCount : 0 };
}

/** Read one record the same way a list is read: collection.get(id) answers under the query's name. */
export function readOne<T>(response: unknown, queryName: string): T | undefined {
  const record = asRecord(response);
  const data = asRecord(record?.data);
  const direct = asRecord(data?.[queryName]) ?? asRecord(record?.[queryName]);
  const items = direct?.items as T[] | undefined;
  return items?.[0];
}

export function itemIdOf(record: Record<string, unknown> | undefined): string | undefined {
  if (!record) return undefined;
  const id = record.itemId ?? record.ItemId;
  return typeof id === "string" ? id : undefined;
}

export function collection(schemaName: string, fields: string[]) {
  return blocksClient.data.collection<Record<string, unknown>>(schemaName, { fields });
}
