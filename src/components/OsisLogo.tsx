"use client";

import React, { useState } from "react";

interface OsisLogoProps {
  className?: string;
}

export default function OsisLogo({ className = "w-10 h-10" }: OsisLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`${className} rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-bold shadow-md shadow-blue-500/20 shrink-0`}
      >
        OS
      </div>
    );
  }

  return (
    <div
      className={`${className} rounded-2xl bg-white/90 border border-blue-100 p-1 flex items-center justify-center shadow-sm overflow-hidden shrink-0`}
    >
      <img
        src="/logo-osis.png"
        alt="Logo OSIS SMK Negeri 1 Patrol"
        onError={() => setHasError(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}
