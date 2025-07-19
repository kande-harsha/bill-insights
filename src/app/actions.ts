'use server';

import { extractBillData, type ExtractBillDataOutput } from '@/ai/flows/extract-bill-data';
import { saveBillData } from '@/ai/flows/save-bill-data';

export async function processAndSaveBill(photoDataUri: string, userId: string) {
  try {
    const extractedData = await extractBillData({ photoDataUri });
    if (!extractedData) {
        throw new Error('Failed to extract data from image.');
    }

    const saveResult = await saveBillData({ userId, billData: extractedData });

    if (!saveResult.success) {
        throw new Error(saveResult.error || 'Failed to save bill data.');
    }

    return { data: { ...extractedData, id: saveResult.billId! }, error: null };
  } catch (e) {
    console.error('Error processing and saving bill:', e);
    const errorMessage = e instanceof Error ? e.message : String(e);
    return { data: null, error: `Failed to process bill. ${errorMessage}` };
  }
}
