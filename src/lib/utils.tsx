import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import React from "react";
import { Stethoscope, GraduationCap, Briefcase, User } from "lucide-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getProfileIcon = (title?: string) => {
  const lowerCaseTitle = title?.toLowerCase() || "";

  if (lowerCaseTitle.includes("student")) {
    return <GraduationCap className="w-4 h-4 text-gray-500" />;
  }
  if (
    lowerCaseTitle.includes("physician") ||
    lowerCaseTitle.includes("doctor") ||
    lowerCaseTitle.includes("md") ||
    lowerCaseTitle.includes("d.o.")
  ) {
    return <Stethoscope className="w-4 h-4 text-gray-500" />;
  }
  if (
    lowerCaseTitle.includes("nurse") ||
    lowerCaseTitle.includes("rn") ||
    lowerCaseTitle.includes("np")
  ) {
    return <Briefcase className="w-4 h-4 text-gray-500" />;
  }
  if (
    lowerCaseTitle.includes("paramedic") ||
    lowerCaseTitle.includes("emt")
  ) {
    return <Briefcase className="w-4 h-4 text-gray-500" />;
  }

  return <User className="w-4 h-4 text-gray-500" />;
};
