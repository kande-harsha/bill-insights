'use client';

import { useState } from 'react';
import { type BillData } from '@/lib/types';
import type { ExtractBillDataOutput } from '@/ai/flows/extract-bill-data';
import { useToast } from '@/hooks/use-toast';
import PageHeader from '@/components/bill-insights/page-header';
import ImageUploader from '@/components/bill-insights/image-uploader';
import DataTable from '@/components/bill-insights/data-table';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileQuestion } from 'lucide-react';

export default function Home() {
  const [bills, setBills] = useState<BillData[]>([]);
  const { toast } = useToast();

  const handleNewBill = (newBill: ExtractBillDataOutput) => {
    setBills((prev) => [{ ...newBill, id: crypto.randomUUID() }, ...prev]);
    toast({
      title: 'Extraction Successful',
      description: `Data for ${newBill.merchantName} has been added.`,
    });
  };

  const handleError = (error: string) => {
    toast({
      variant: 'destructive',
      title: 'An Error Occurred',
      description: error,
    });
  };

  const EmptyState = () => (
    <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed shadow-none">
      <CardHeader>
        <div className="mx-auto bg-secondary p-4 rounded-full mb-4">
          <FileQuestion className="w-10 h-10 text-muted-foreground" />
        </div>
        <CardTitle className="font-headline">No Bills Yet</CardTitle>
        <CardDescription>
          Upload a bill or receipt to see the extracted data appear here.
        </CardDescription>
      </CardHeader>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <PageHeader />
        <div className="mt-8">
          <ImageUploader onNewBill={handleNewBill} onError={handleError} />
        </div>
        <div className="mt-8">
          {bills.length > 0 ? <DataTable data={bills} /> : <EmptyState />}
        </div>
      </main>
    </div>
  );
}
