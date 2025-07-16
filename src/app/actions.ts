'use server';

import { extractBillData } from '@/ai/flows/extract-bill-data';

export async function processBillImage(photoDataUri: string) {
  try {
    const result = await extractBillData({ photoDataUri });
    return { data: result, error: null };
  } catch (e) {
    console.error('Error processing bill image:', e);
    const errorMessage = e instanceof Error ? e.message : String(e);
    return { data: null, error: `Failed to extract data from image. ${errorMessage}` };
  }
}
