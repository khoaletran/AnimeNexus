export interface ModalRecord {
  readonly id: string;
  readonly title?: string;
  readonly dismissible: boolean;
}

export const DISMISS_KEY_NAMES = ["Escape", "ButtonB"] as const;

/**
 * Pure LIFO modal stack helpers.
 * Uses for..of instead of .length/.size() so both Node 24 and roblox-ts run identically.
 */
export function countRecords<T>(items: readonly T[]): number {
  let count = 0;
  for (const item of items) {
    count += item !== undefined ? 1 : 1;
  }
  return count;
}

export function getTopModalRecord(stack: readonly ModalRecord[]): ModalRecord | undefined {
  let top: ModalRecord | undefined;
  for (const item of stack) {
    top = item;
  }
  return top;
}

export function pushModalRecord(
  stack: readonly ModalRecord[],
  nextRecord: ModalRecord,
): readonly ModalRecord[] {
  const nextStack: ModalRecord[] = [];
  for (const item of stack) {
    if (item.id !== nextRecord.id) {
      nextStack.push(item);
    }
  }
  nextStack.push(nextRecord);
  return nextStack;
}

export function popTopModalRecord(stack: readonly ModalRecord[]): {
  readonly nextStack: readonly ModalRecord[];
  readonly removed?: ModalRecord;
} {
  const total = countRecords(stack);
  if (total === 0) {
    return { nextStack: stack, removed: undefined };
  }

  const nextStack: ModalRecord[] = [];
  let removed: ModalRecord | undefined;
  let index = 0;
  for (const item of stack) {
    index += 1;
    if (index === total) {
      removed = item;
    } else {
      nextStack.push(item);
    }
  }
  return { nextStack, removed };
}

export function dismissTopModalRecord(stack: readonly ModalRecord[]): {
  readonly nextStack: readonly ModalRecord[];
  readonly removed?: ModalRecord;
} {
  const top = getTopModalRecord(stack);
  if (!top || !top.dismissible) {
    return { nextStack: stack, removed: undefined };
  }
  return popTopModalRecord(stack);
}

export function removeModalRecordById(
  stack: readonly ModalRecord[],
  id: string,
): {
  readonly nextStack: readonly ModalRecord[];
  readonly removed?: ModalRecord;
} {
  const nextStack: ModalRecord[] = [];
  let removed: ModalRecord | undefined;
  for (const item of stack) {
    if (item.id === id) {
      removed = item;
    } else {
      nextStack.push(item);
    }
  }
  if (!removed) {
    return { nextStack: stack, removed: undefined };
  }
  return { nextStack, removed };
}

export function isDismissKeyName(keyName: string): boolean {
  for (const candidate of DISMISS_KEY_NAMES) {
    if (keyName === candidate) {
      return true;
    }
  }
  return false;
}
