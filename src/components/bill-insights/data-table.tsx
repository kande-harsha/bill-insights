'use client';

import { useState, useMemo } from 'react';
import { type BillData } from '@/lib/types';
import { exportToCsv } from '@/lib/csv';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, ArrowUpDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

type SortConfig = {
  key: keyof Omit<BillData, 'id'>;
  direction: 'ascending' | 'descending';
};

export default function DataTable({ data }: { data: BillData[] }) {
  const [filter, setFilter] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);

  const handleExport = () => {
    const dataToExport = sortedData.map(({ id, ...rest }) => rest);
    exportToCsv(dataToExport, 'bill_insights.csv');
  };
  
  const requestSort = (key: keyof Omit<BillData, 'id'>) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const filteredData = useMemo(() => {
    if (!filter) return data;
    return data.filter(item =>
      Object.values(item).some(value =>
        String(value).toLowerCase().includes(filter.toLowerCase())
      )
    );
  }, [data, filter]);

  const sortedData = useMemo(() => {
    let sortableItems = [...filteredData];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        
        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;
        
        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredData, sortConfig]);

  const SortableHeader = ({
    columnKey,
    children,
  }: {
    columnKey: keyof Omit<BillData, 'id'>;
    children: React.ReactNode;
  }) => (
    <TableHead onClick={() => requestSort(columnKey)} className="cursor-pointer group">
      <div className="flex items-center gap-2">
        {children}
        <ArrowUpDown className={cn("h-4 w-4 text-muted-foreground/50 transition-opacity", 
          sortConfig?.key === columnKey ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )} />
      </div>
    </TableHead>
  );

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <CardTitle className="font-headline">Your Bills</CardTitle>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search all fields..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={handleExport} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <SortableHeader columnKey="merchantName">Merchant</SortableHeader>
                <SortableHeader columnKey="amountPaid">Amount</SortableHeader>
                <SortableHeader columnKey="paymentDate">Payment Date</SortableHeader>
                <SortableHeader columnKey="dueDate">Due Date</SortableHeader>
                <SortableHeader columnKey="paymentMethod">Payment Method</SortableHeader>
                <SortableHeader columnKey="billInvoiceNumber">Invoice #</SortableHeader>
                <SortableHeader columnKey="referenceTransactionNumber">Reference #</SortableHeader>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedData.length > 0 ? (
                sortedData.map((bill) => (
                  <TableRow key={bill.id} className="hover:bg-accent/50">
                    <TableCell className="font-medium">{bill.merchantName}</TableCell>
                    <TableCell>
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(bill.amountPaid)}
                    </TableCell>
                    <TableCell>{bill.paymentDate}</TableCell>
                    <TableCell>{bill.dueDate || 'N/A'}</TableCell>
                    <TableCell>{bill.paymentMethod}</TableCell>
                    <TableCell>{bill.billInvoiceNumber}</TableCell>
                    <TableCell>{bill.referenceTransactionNumber}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No results found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
