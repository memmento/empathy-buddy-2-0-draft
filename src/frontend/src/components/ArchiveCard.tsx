import { MyExpressionsPanel } from "./MyExpressionsPanel";
import { ResponsesIGavePanel } from "./ResponsesIGavePanel";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";

type ArchiveView = "myExpressions" | "responsesIGave";

interface ArchiveCardProps {
  userId: string;
  archiveView: ArchiveView;
  setArchiveView: (view: ArchiveView) => void;
  onViewResponse: (expressionId: string) => void;
}

export function ArchiveCard({
  userId,
  archiveView,
  setArchiveView,
  onViewResponse,
}: ArchiveCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Archive</CardTitle>
        <CardDescription>
          View your expressions and responses you've given
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <Button
            onClick={() => setArchiveView("myExpressions")}
            variant={archiveView === "myExpressions" ? "default" : "outline"}
            size="sm"
          >
            My Expressions
          </Button>
          <Button
            onClick={() => setArchiveView("responsesIGave")}
            variant={archiveView === "responsesIGave" ? "default" : "outline"}
            size="sm"
          >
            Responses I Gave
          </Button>
        </div>

        {archiveView === "myExpressions" && userId && (
          <MyExpressionsPanel userId={userId} onViewResponse={onViewResponse} />
        )}

        {archiveView === "responsesIGave" && userId && (
          <ResponsesIGavePanel userId={userId} />
        )}
      </CardContent>
    </Card>
  );
}
