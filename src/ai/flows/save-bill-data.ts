'use server';

/**
 * @fileOverview Saves extracted bill data to MongoDB.
 *
 * - saveBillData - A function that handles saving the bill data.
 * - SaveBillDataInput - The input type for the saveBillData function.
 * - SaveBillDataOutput - The return type for the saveBillData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import clientPromise from '@/lib/mongodb';
import { type InsertOneResult } from 'mongodb';

const BillDataSchema = z.object({
  paymentDate: z.string().describe('The date the payment was made.'),
  amountPaid: z.number().describe('The amount paid.'),
  billInvoiceNumber: z.string().describe('The bill or invoice number.'),
  merchantName: z.string().describe('The name of the merchant or payee.'),
  paymentMethod: z.string().describe('The method of payment used.'),
  referenceTransactionNumber: z
    .string()
    .describe('The reference or transaction number.'),
  dueDate: z.string().optional().describe('The due date, if available.'),
});

const SaveBillDataInputSchema = z.object({
  userId: z.string().describe('The ID of the user who owns this bill.'),
  billData: BillDataSchema,
  currency: z.string().default('USD').describe('The currency of the amount paid.'),
  category: z.string().default('Uncategorized').describe('The category of the bill.'),
});
export type SaveBillDataInput = z.infer<typeof SaveBillDataInputSchema>;

const SaveBillDataOutputSchema = z.object({
  success: z.boolean(),
  billId: z.string().optional(),
  error: z.string().optional(),
});
export type SaveBillDataOutput = z.infer<typeof SaveBillDataOutputSchema>;

export async function saveBillData(
  input: SaveBillDataInput
): Promise<SaveBillDataOutput> {
  return saveBillDataFlow(input);
}

const saveBillDataFlow = ai.defineFlow(
  {
    name: 'saveBillDataFlow',
    inputSchema: SaveBillDataInputSchema,
    outputSchema: SaveBillDataOutputSchema,
  },
  async (input) => {
    try {
      const client = await clientPromise;
      const db = client.db();
      const collection = db.collection('bills');

      const docToInsert = {
        userId: input.userId,
        amount: input.billData.amountPaid,
        currency: input.currency,
        category: input.category,
        description: `Bill from ${input.billData.merchantName}`,
        ...input.billData,
        createdAt: new Date(),
      };

      const result: InsertOneResult = await collection.insertOne(docToInsert);

      if (result.insertedId) {
        return {
          success: true,
          billId: result.insertedId.toHexString(),
        };
      } else {
        return {
          success: false,
          error: 'Failed to insert document into database.',
        };
      }
    } catch (e) {
      let errorMessage = 'An unknown error occurred.';
      if (e instanceof Error) {
        errorMessage = e.message;
        if (errorMessage.includes('querySrv EBADNAME')) {
          errorMessage = 'Database connection failed. Please check your MONGODB_URI environment variable format.';
        } else if (errorMessage.includes('querySrv ENOTFOUND')) {
          errorMessage = 'Database connection failed. The cluster hostname was not found. Please verify your MONGODB_URI.';
        } else if (errorMessage.includes('ECONNREFUSED')) {
            errorMessage = 'Database connection refused. This likely means the MONGODB_URI is missing or invalid, and the app is trying to connect to a local database. Please verify your MONGODB_URI in the .env file.';
        }
      }
      console.error('Error in saveBillDataFlow:', e);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }
);
