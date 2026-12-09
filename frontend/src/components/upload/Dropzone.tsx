"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { uploadDatasetFile } from "@/lib/api";
import { useDataset } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  UploadCloud,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export default function Dropzone() {
  const router = useRouter();
  const { loadAndSaveDataset } = useDataset();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successState, setSuccessState] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const validateAndProcessFile = (file: File) => {
    setErrorMessage(null);
    const validExtensions = [".csv", ".xlsx", ".xls", ".txt"];
    const fileExt = "." + file.name.split(".").pop()?.toLowerCase();

    if (!validExtensions.includes(fileExt)) {
      setErrorMessage(
        `Invalid file format "${fileExt}". Please upload a CSV, XLSX, or XLS file.`
      );
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setErrorMessage("File size exceeds 50MB limit.");
      return;
    }

    startUpload(file);
  };

  const startUpload = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(20);
    setErrorMessage(null);

    try {
      setUploadProgress(50);
      const summary = await uploadDatasetFile(file);
      setUploadProgress(85);

      await loadAndSaveDataset(summary);
      setUploadProgress(100);
      setSuccessState(true);

      setTimeout(() => {
        router.push("/workspace");
      }, 700);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "An error occurred while processing the dataset."
      );
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".csv,.xlsx,.xls"
        className="hidden"
      />

      {/* Main Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center p-8 sm:p-12 rounded-xl border-2 border-dashed transition-colors cursor-pointer select-none ${
          isDragging
            ? "border-[#6B2BEA] bg-[#6B2BEA]/5"
            : "border-border bg-muted/40 hover:bg-muted/70 hover:border-foreground/30"
        } ${isUploading ? "pointer-events-none" : ""}`}
      >
        <div className="size-14 rounded-xl bg-card border border-border flex items-center justify-center text-foreground mb-4">
          {isUploading ? (
            <Loader2 className="size-7 text-[#6B2BEA] animate-spin" />
          ) : successState ? (
            <CheckCircle2 className="size-7 text-[#3BA0E6]" />
          ) : (
            <UploadCloud className="size-7 text-foreground" />
          )}
        </div>

        <div className="text-center flex flex-col gap-1.5 max-w-md">
          <h3 className="text-base sm:text-lg font-semibold text-foreground">
            {isUploading
              ? "Parsing & Analyzing Dataset..."
              : successState
              ? "Dataset Loaded! Redirecting..."
              : "Drag & drop your dataset here"}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Supports <span className="font-semibold text-foreground">CSV</span>,{" "}
            <span className="font-semibold text-foreground">XLSX</span>, and{" "}
            <span className="font-semibold text-foreground">XLS</span> files up to
            50MB
          </p>
        </div>

        {!isUploading && (
          <Button type="button" variant="outline" className="mt-6">
            <FileSpreadsheet data-icon="inline-start" />
            <span>Browse Files</span>
          </Button>
        )}

        {/* Progress Bar */}
        {isUploading && (
          <div className="w-full max-w-xs mt-6 flex flex-col gap-2">
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden border border-border">
              <div
                className="h-full bg-[#6B2BEA] transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>Extracting columns &amp; rows</span>
              <span>{uploadProgress}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-3">
          <AlertCircle className="size-4 shrink-0" />
          <span className="flex-1">{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
