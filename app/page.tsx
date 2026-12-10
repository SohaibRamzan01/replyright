import { ReplyDashboard } from "@/components/reviews/reply-dashboard";
import { hasKey } from "@/lib/lab/gemini";
export const dynamic = "force-dynamic";

export default function Home() {
  return <ReplyDashboard liveEnabled={hasKey()} />;
}
