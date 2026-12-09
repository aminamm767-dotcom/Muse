import { readStore } from "@/lib/store";
import { aiConfig } from "@/lib/ai";
import { IdeasClient } from "@/components/IdeasClient";

export const dynamic = "force-dynamic";

export default async function IdeasPage() {
  const store = readStore();
  const ai = aiConfig();
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-[#0f2040]">Ideas</h1>
      <p className="mt-2 text-lg text-[#6b7280]">
        Student projects, research topics and social-media ideas — each one based on a real story.
      </p>
      <div className="mt-6">
        <IdeasClient initialIdeas={store.ideas} aiEnabled={ai.enabled} />
      </div>
    </div>
  );
}
