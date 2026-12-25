/** 背包每类的固定格数：装备 / 道具 / 种子 / 杂物 / 鱼篓各自独立计格。 */
export const BAG_SLOT_CAP = 5000;
export const BAG_STACK_LIMIT = 999;
/** 旧存档里的背包等级字段，仅用于兼容读取，已不再影响容量。 */
export const BAG_MAX_LEVEL = 15;

export function normalizeBackpackLevel(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return 1;
  return Math.min(BAG_MAX_LEVEL, Math.max(1, Math.round(n)));
}

/** 每个分类的格数：固定 5000 格，与等级无关。 */
export function backpackSlots(_level?: unknown): number {
  return BAG_SLOT_CAP;
}

/** 单个物品堆叠到 999 后要占新格。 */
export function bagStackSlots(count: number): number {
  if (!Number.isFinite(count) || count <= 0) return 0;
  return Math.ceil(Math.trunc(count) / BAG_STACK_LIMIT);
}

/** 一个分类当前占用的格数。 */
export function bagUsedSlots(items: Record<string, number>): number {
  return Object.values(items).reduce((sum, count) => sum + bagStackSlots(count), 0);
}

/** 往一个分类追加 amount 份某物品，需要新增多少格。 */
export function bagAddSlotCost(items: Record<string, number>, key: string, amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return bagStackSlots((items[key] ?? 0) + amount) - bagStackSlots(items[key] ?? 0);
}

export interface BagAddResult {
  ok: boolean;
  used: number;
  slots: number;
  extra: number;
}

/** 分类是否还有足够空格放下这次收获/购买。 */
export function bagAddCheck(
  items: Record<string, number>,
  key: string,
  amount: number,
  level: unknown,
): BagAddResult {
  const slots = backpackSlots(level);
  const used = bagUsedSlots(items);
  const extra = bagAddSlotCost(items, key, amount);
  return { ok: used + extra <= slots, used, slots, extra };
}
