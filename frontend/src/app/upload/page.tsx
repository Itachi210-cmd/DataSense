"use client";

import React from "react";
import Link from "next/link";
import Dropzone from "@/components/upload/Dropzone";
import DemoSelector from "@/components/upload/DemoSelector";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export default function UploadPage() {
  return (
    <div className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 flex flex-col gap-8">
      {/* Back button */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="text-center flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
          Upload Dataset
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
          Upload a spreadsheet or load a demo dataset to start cleaning,
          statistical exploration, and visualization.
        </p>
      </div>

      {/* Main Upload Dropzone */}
      <Card>
        <CardContent className="p-6 sm:p-8">
          <Dropzone />
        </CardContent>
      </Card>

      {/* Demo Selector */}
      <div id="demos" className="pt-2">
        <DemoSelector />
      </div>
    </div>
  );
}
