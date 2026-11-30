import { CircleCheck, CircleX, Clock, LoaderCircle, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type SubmissionStatus, type TestStatus } from "@/lib/grading/verdict";

export function VerdictBadge({ status }: { status: SubmissionStatus | TestStatus }) {
  const label = STATUS_LABELS[status];
  if (status === "accepted" || status === "passed") {
    return (
      <Badge variant="success">
        <CircleCheck className="size-3.5" aria-hidden="true" /> {label}
      </Badge>
    );
  }
  if (status === "running") {
    return (
      <Badge variant="secondary">
        <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> {label}
      </Badge>
    );
  }
  if (status === "time_limit" || status === "output_limit") {
    return (
      <Badge variant="warning">
        <Clock className="size-3.5" aria-hidden="true" /> {label}
      </Badge>
    );
  }
  if (status === "internal_error") {
    return (
      <Badge variant="outline">
        <TriangleAlert className="size-3.5" aria-hidden="true" /> {label}
      </Badge>
    );
  }
  return (
    <Badge variant="danger">
      <CircleX className="size-3.5" aria-hidden="true" /> {label}
    </Badge>
  );
}
