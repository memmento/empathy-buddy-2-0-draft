import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";

interface AnonymousIdCardProps {
  userId: string;
}

export function AnonymousIdCard({ userId }: AnonymousIdCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Anonymous ID</CardTitle>
        <CardDescription>
          This ID is stored locally and identifies you across sessions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="bg-muted/50 rounded-md p-4">
          <p className="font-mono text-sm break-all">
            {userId || "Loading..."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
