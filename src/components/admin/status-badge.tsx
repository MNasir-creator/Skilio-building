import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: "draft" | "published" }) {
  return status === "published" ? <Badge>Published</Badge> : <Badge variant="outline">Draft</Badge>;
}
