import { Heart, Home, Mic } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

interface WhatsNextScreenProps {
  onGoHome: () => void;
  onExpress: () => void;
  onListen: () => void;
}

export function WhatsNextScreen({
  onGoHome,
  onExpress,
  onListen,
}: WhatsNextScreenProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col gap-4 py-4">
          <h2 className="text-xl font-semibold text-center mb-2">
            What would you like to do next?
          </h2>

          <Button
            onClick={onGoHome}
            variant="outline"
            className="w-full"
            size="lg"
            data-ocid="whats_next.go_home_button"
          >
            <Home className="mr-2 h-5 w-5" />
            Go Home
          </Button>

          <Button
            onClick={onExpress}
            className="w-full"
            size="lg"
            data-ocid="whats_next.express_button"
          >
            <Mic className="mr-2 h-5 w-5" />
            Express Yourself
          </Button>

          <Button
            onClick={onListen}
            variant="secondary"
            className="w-full"
            size="lg"
            data-ocid="whats_next.listen_button"
          >
            <Heart className="mr-2 h-5 w-5" />
            Listen to Someone
          </Button>

          <Button
            variant="outline"
            className="w-full opacity-60"
            size="lg"
            disabled
            data-ocid="whats_next.support_button"
          >
            Support the Platform
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
