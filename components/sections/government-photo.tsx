"use client";

import { useState } from "react";
import Image from "next/image";
import { UserRound } from "lucide-react";
import type { GovernmentMember } from "@/data/profile";
import { cn } from "@/lib/utils";

interface GovernmentPhotoProps {
  member: GovernmentMember;
  villageName: string;
  className?: string;
  sizes: string;
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function GovernmentPhoto({
  member,
  villageName,
  className,
  sizes,
}: GovernmentPhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const photoSrc = "foto" in member && member.foto ? member.foto : null;
  const shouldShowImage = Boolean(photoSrc) && failedSrc !== photoSrc;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-purple-100",
        className,
      )}
    >
      {shouldShowImage && photoSrc ? (
        <Image
          src={photoSrc}
          alt={`Foto ${member.nama}, ${member.jabatan} ${villageName}`}
          fill
          sizes={sizes}
          className="object-cover"
          onError={() => setFailedSrc(photoSrc)}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-linear-to-br from-purple-50 to-indigo-100 text-purple-700">
          <UserRound className="mb-2 size-7 text-purple-500" />
          <span className="text-lg font-bold">{getInitials(member.nama)}</span>
        </div>
      )}
    </div>
  );
}
