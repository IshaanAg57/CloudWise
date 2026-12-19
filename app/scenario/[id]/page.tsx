import { Suspense } from "react";
import ScenarioView from "@/components/ScenarioView";

async function Inner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ScenarioView id={id} />;
}

export default function ScenarioPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <Inner params={params} />
    </Suspense>
  );
}