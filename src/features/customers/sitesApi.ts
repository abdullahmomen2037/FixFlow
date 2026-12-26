import { collection, assertAcknowledged, readList } from "../../lib/blocks/data";

export type Site = {
  itemId?: string;
  siteName?: string;
  address?: string;
  customerId?: string;
};

export type EquipmentType = "Air conditioner" | "Lift" | "Generator";

export type Equipment = {
  itemId?: string;
  name?: string;
  equipType?: EquipmentType | string;
  makeModel?: string;
  serialNumber?: string;
  siteId?: string;
  customerId?: string;
};

export type JobSummary = {
  itemId?: string;
  title?: string;
  customerId?: string;
  equipmentName?: string;
  status?: string;
  dueDate?: string;
  technicianName?: string;
  createdAt?: string;
};

export const EQUIPMENT_TYPES: EquipmentType[] = ["Air conditioner", "Lift", "Generator"];

const sites = collection("Site", ["siteName", "address", "customerId"]);
const equipment = collection("Equipment", ["name", "equipType", "makeModel", "serialNumber", "siteId", "customerId"]);
const jobs = collection("Job", ["title", "customerId", "equipmentName", "status", "dueDate", "technicianName", "createdAt"]);

export async function listSites(customerId: string): Promise<Site[]> {
  const result = readList<Site>(
    await sites.list({ pageNo: 1, pageSize: 500, filter: { customerId }, sort: { siteName: 1 } }),
    "getSites"
  );
  return result.items;
}

export async function createSite(input: { siteName: string; address: string; customerId: string }): Promise<void> {
  assertAcknowledged(await sites.create(input), "Saving the site");
}

export async function listEquipment(customerId: string): Promise<Equipment[]> {
  const result = readList<Equipment>(
    await equipment.list({ pageNo: 1, pageSize: 500, filter: { customerId }, sort: { name: 1 } }),
    "getEquipment"
  );
  return result.items;
}

export async function createEquipment(input: {
  name: string;
  equipType: string;
  makeModel: string;
  serialNumber: string;
  siteId: string;
  customerId: string;
}): Promise<void> {
  assertAcknowledged(await equipment.create(input), "Saving the equipment");
}

export async function listCustomerJobs(customerId: string): Promise<JobSummary[]> {
  const result = readList<JobSummary>(
    await jobs.list({ pageNo: 1, pageSize: 500, filter: { customerId } }),
    "getJobs"
  );
  const rows = [...result.items];
  rows.sort((a, b) => {
    const aDue = new Date(a.dueDate ?? 0).getTime();
    const bDue = new Date(b.dueDate ?? 0).getTime();
    if (bDue !== aDue) return bDue - aDue;
    return new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
  });
  return rows;
}

export function nextSiteNameError(value: string): string | undefined {
  return value.trim() ? undefined : "Give the site a name.";
}
