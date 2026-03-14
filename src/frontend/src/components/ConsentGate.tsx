import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useState } from "react";

type ConsentGateProps = {
  reminderText: string;
  onComplete: () => void;
};

export function ConsentGate({ reminderText, onComplete }: ConsentGateProps) {
  const [checked, setChecked] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto px-6 py-8 gap-6">
      {/* Reminder text card */}
      <div className="w-full bg-accent/40 border border-accent rounded-2xl px-6 py-6 text-center shadow-sm">
        <p className="text-base text-foreground leading-relaxed font-medium">
          {reminderText}
        </p>
      </div>

      {/* Checkbox row */}
      <div className="flex items-center gap-3 w-full py-2 cursor-pointer select-none">
        <Checkbox
          id="consent-checkbox"
          checked={checked}
          onCheckedChange={(value) => setChecked(value === true)}
          data-ocid="consent.checkbox"
          className="h-5 w-5 shrink-0"
        />
        <Label
          htmlFor="consent-checkbox"
          className="text-sm text-foreground leading-snug cursor-pointer"
        >
          I understand and agree.
        </Label>
      </div>

      {/* Continue button */}
      <Button
        variant="default"
        size="lg"
        disabled={!checked}
        onClick={() => {
          if (checked) onComplete();
        }}
        data-ocid="consent.submit_button"
        className="w-full transition-opacity"
      >
        Continue
      </Button>
    </div>
  );
}

export default ConsentGate;
