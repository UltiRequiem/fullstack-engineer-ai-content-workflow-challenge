import { useState } from "react";
import { api, type NewGeneration } from "../api/client";
import { useProviders, useWrite } from "../api/queries";
import type { ContentDetail } from "../api/types";
import { Button, Card, ErrorNotice, Select, TextArea } from "./ui";

/** Drafting: a new AI text for an original, or re-translating a translation. */
export function AIPanel({
	content,
	dirty,
}: {
	content: ContentDetail;
	dirty: boolean;
}) {
	const rejection =
		content.review_state === "rejected"
			? (content.review_events.find((event) => event.action === "reject")
					?.comment ?? "")
			: "";
	// `null` until typed, so a rejection comment arriving later still pre-fills.
	const [typed, setTyped] = useState<string | null>(null);
	const instructions = typed ?? rejection;
	const [provider, setProvider] = useState("");
	const providers = useProviders();
	const source = content.source;
	const run = useWrite(
		({ pieceId, ...data }: NewGeneration & { pieceId: string }) =>
			api.generate(pieceId, data),
		() => setTyped(null),
	);

	const canGenerate = content.allowed_actions.includes("generate");
	// A translation is rewritten from its original, so the request goes there.
	const canRetranslate =
		source !== null && !content.busy && content.review_state !== "approved";
	if (!canGenerate && !canRetranslate) return null;

	function start() {
		if (
			content.review_state === "reviewed" &&
			!window.confirm("Replace the reviewed text with a new AI version?")
		)
			return;
		const shared = {
			instructions: instructions || undefined,
			provider: provider || undefined,
		};
		run.mutate(
			source
				? {
						...shared,
						pieceId: source.piece_id,
						kind: "translate",
						expected_version: source.version,
						target_locale: content.locale,
						expected_target_version: content.version,
					}
				: {
						...shared,
						pieceId: content.id,
						kind: "generate",
						expected_version: content.version,
					},
		);
	}

	const label = source
		? "Translate again"
		: content.versions.length
			? "Regenerate"
			: "Generate draft";

	return (
		<Card title="AI draft">
			<TextArea
				label={
					rejection
						? "Feedback for the next attempt"
						: "Instructions (optional)"
				}
				maxLength={1000}
				value={instructions}
				onChange={(event) => setTyped(event.target.value)}
			/>
			{(providers.data?.providers.length ?? 0) > 1 && (
				<Select
					label="Provider"
					value={provider}
					onChange={(event) => setProvider(event.target.value)}
				>
					<option value="">Default ({providers.data?.default})</option>
					{providers.data?.providers.map((option) => (
						<option key={option.name} value={option.name}>
							{option.name} · {option.model}
						</option>
					))}
				</Select>
			)}
			<ErrorNotice error={run.error} />
			<Button
				variant="primary"
				disabled={dirty || run.isPending}
				onClick={start}
			>
				{label}
			</Button>
		</Card>
	);
}
