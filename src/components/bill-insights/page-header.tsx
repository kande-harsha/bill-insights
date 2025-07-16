import { ReceiptText } from 'lucide-react';

export default function PageHeader() {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center bg-primary text-primary-foreground p-3 rounded-full mb-4 shadow-md">
        <ReceiptText className="w-10 h-10" />
      </div>
      <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tighter text-foreground">
        Bill Insights
      </h1>
      <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
        Effortlessly upload your bills and receipts. Our AI will extract the details, so you don't have to.
      </p>
    </div>
  );
}
