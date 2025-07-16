import type { ExtractBillDataOutput } from '@/ai/flows/extract-bill-data';

export type BillData = ExtractBillDataOutput & { id: string };
