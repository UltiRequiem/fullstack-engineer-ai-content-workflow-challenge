import { useQuery } from "@tanstack/react-query";
import { fetchHealth } from "./api/health";

export function App() {
	const health = useQuery({ queryKey: ["health"], queryFn: fetchHealth });

	return (
		<main className="mx-auto max-w-2xl p-8">
			<h1 className="font-semibold text-2xl">ACME Content Workflow</h1>
			<p className="mt-2 text-gray-600">
				API status:{" "}
				{health.isPending ? "checking" : health.isError ? "unreachable" : "ok"}
			</p>
		</main>
	);
}
