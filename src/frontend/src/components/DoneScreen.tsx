import { CheckCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

interface DoneScreenProps {
  message: string;
  onContinue: () => void;
}

export function DoneScreen({ message, onContinue }: DoneScreenProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col items-center gap-6 py-8 text-center">
          <CheckCircle className="h-16 w-16 text-primary" />
          <p className="text-lg text-foreground max-w-sm leading-relaxed">
            {message}
          </p>
          <Button
            onClick={onContinue}
            className="w-full"
            size="lg"
            data-ocid="done_screen.continue_button"
          >
            Continue
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
