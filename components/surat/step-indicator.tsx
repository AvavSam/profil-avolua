import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: number;
  steps?: string[];
}

const defaultSteps = ["Jenis Surat", "Data Pemohon", "Konfirmasi"];

export function StepIndicator({
  currentStep,
  steps = defaultSteps,
}: StepIndicatorProps) {
  return (
    <div
      className="grid gap-2 sm:gap-4"
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isComplete = stepNumber < currentStep;

        return (
          <div key={step} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors",
                isComplete &&
                  "border-emerald-600 bg-emerald-600 text-white",
                isActive &&
                  "border-emerald-600 bg-emerald-50 text-emerald-700",
                !isActive &&
                  !isComplete &&
                  "border-gray-200 bg-white text-gray-400"
              )}
            >
              {isComplete ? <Check className="h-4 w-4" /> : stepNumber}
            </div>
            <span
              className={cn(
                "hidden text-sm font-medium sm:inline",
                isActive || isComplete ? "text-gray-900" : "text-gray-400"
              )}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}
