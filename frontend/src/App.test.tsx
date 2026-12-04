import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { App } from "./App";

afterEach(() => vi.unstubAllGlobals());

test("shows the API status once the health check answers", async () => {
	vi.stubGlobal("fetch", async () => Response.json({ status: "ok" }));

	render(
		<QueryClientProvider client={new QueryClient()}>
			<App />
		</QueryClientProvider>,
	);

	expect(await screen.findByText("API status: ok")).toBeDefined();
});
