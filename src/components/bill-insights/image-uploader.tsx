'use client';

import { useState, useRef, type ChangeEvent, type DragEvent } from 'react';
import type { ExtractBillDataOutput } from '@/ai/flows/extract-bill-data';
import { processAndSaveBill } from '@/app/actions';
import { UploadCloud, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface ImageUploaderProps {
  onNewBill: (bill: ExtractBillDataOutput & { id: string }) => void;
  onError: (error: string) => void;
}

export default function ImageUploader({ onNewBill, onError }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedFiles, setProcessedFiles] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent<HTMLDivElement>, dragState: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(dragState);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    handleDrag(e, false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      void processFiles(files);
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      void processFiles(files);
    }
  };

  const processFiles = async (files: FileList) => {
    setIsProcessing(true);
    setTotalFiles(files.length);
    setProcessedFiles(0);
    
    // This is a placeholder. In a real app, you would get this
    // from your authentication provider (e.g., Firebase Auth).
    const userId = 'user_placeholder_id';

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) {
        onError(`File ${file.name} is not an image.`);
        continue;
      }

      try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
          const photoDataUri = reader.result as string;
          const result = await processAndSaveBill(photoDataUri, userId);

          if (result.error) {
            onError(result.error);
          } else if (result.data) {
            onNewBill(result.data);
          }
          setProcessedFiles(prev => prev + 1);
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'An unknown error occurred during file read.';
        onError(`Could not process ${file.name}: ${message}`);
        setProcessedFiles(prev => prev + 1);
      }
    }
    
    // Using a timeout to allow the final progress bar update to render before hiding it
    setTimeout(() => {
        setIsProcessing(false);
    }, 1000);
  };
  
  const progressValue = totalFiles > 0 ? (processedFiles / totalFiles) * 100 : 0;

  return (
    <div
      className={cn(
        'relative group w-full p-8 border-2 border-dashed rounded-lg text-center transition-all duration-300',
        isDragging ? 'border-primary bg-accent' : 'border-border hover:border-primary/80 hover:bg-accent/50',
        isProcessing ? 'cursor-not-allowed' : 'cursor-pointer'
      )}
      onDragEnter={(e) => handleDrag(e, true)}
      onDragLeave={(e) => handleDrag(e, false)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
        disabled={isProcessing}
      />

      {isProcessing ? (
        <div className="flex flex-col items-center justify-center h-full">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg font-medium text-foreground">Processing Images...</p>
            <p className="text-sm text-muted-foreground">{`File ${processedFiles} of ${totalFiles}`}</p>
            <Progress value={progressValue} className="w-full max-w-sm mt-4" />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full">
          <div className="p-4 bg-primary/10 rounded-full mb-4 border border-primary/20">
            <UploadCloud className="h-12 w-12 text-primary" />
          </div>
          <p className="text-lg font-medium text-foreground">
            <span className="text-primary font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            PNG, JPG, or GIF (multiple files are supported)
          </p>
        </div>
      )}
    </div>
  );
}
