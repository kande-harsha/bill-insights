// This file is machine-generated - edit at your own risk!

'use server';

/**
 * @fileOverview Extracts data from an uploaded bill or receipt image.
 *
 * - extractBillData - A function that handles the bill data extraction process.
 * - ExtractBillDataInput - The input type for the extractBillData function.
 * - ExtractBillDataOutput - The return type for the extractBillData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractBillDataInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a bill or receipt, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractBillDataInput = z.infer<typeof ExtractBillDataInputSchema>;

const ExtractBillDataOutputSchema = z.object({
  paymentDate: z.string().describe('The date the payment was made.'),
  amountPaid: z.number().describe('The amount paid.'),
  billInvoiceNumber: z.string().describe('The bill or invoice number.'),
  merchantName: z.string().describe('The name of the merchant or payee.'),
  paymentMethod: z.string().describe('The method of payment used.'),
  referenceTransactionNumber:
    z.string().describe('The reference or transaction number.'),
  dueDate: z.string().optional().describe('The due date, if available.'),
});
export type ExtractBillDataOutput = z.infer<typeof ExtractBillDataOutputSchema>;

export async function extractBillData(input: ExtractBillDataInput): Promise<ExtractBillDataOutput> {
  return extractBillDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractBillDataPrompt',
  input: {schema: ExtractBillDataInputSchema},
  output: {schema: ExtractBillDataOutputSchema},
  prompt: `You are an expert financial assistant specializing in extracting data from payment bills and receipts.

You will use the information from the image to extract the following fields:
- paymentDate: The date the payment was made.
- amountPaid: The amount paid.
- billInvoiceNumber: The bill or invoice number.
- merchantName: The name of the merchant or payee.
- paymentMethod: The method of payment used.
- referenceTransactionNumber: The reference or transaction number.
- dueDate: The due date, if available.

Extract all available information from the following image. If a field is not present, leave it blank.

Image: {{media url=photoDataUri}}
`,
});

const extractBillDataFlow = ai.defineFlow(
  {
    name: 'extractBillDataFlow',
    inputSchema: ExtractBillDataInputSchema,
    outputSchema: ExtractBillDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
