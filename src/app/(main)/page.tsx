import { Heute } from "@/views/Heute";
import { setSummaries, lessons } from "@/lib/content";
export default function Page() {
  return <Heute sets={setSummaries()} lessons={lessons} />;
}
