export type PixReceiver = { key: string; name: string; city: string };

export function isReceiverReady(receiver: PixReceiver): boolean;
export function buildPixCode(receiver: PixReceiver): string;
