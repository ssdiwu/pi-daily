import { promises as fs } from "node:fs";
import path from "node:path";

import { resolveSessionRoot } from "./session-scan.ts";
import { parseDailyArgs } from "./args.ts";
import { summarizeReportWithAI } from "./ai-summary.ts";
import { detectLocale } from "./locale.ts";
import { redactText } from "./redact.ts";
import { generateDailyReportModel, getDefaultReportPath } from "./report-model.ts";
import { renderMarkdownReport } from "./markdown-render.ts";
import type { BuildDailyResult, BuildDailyRuntime } from "./types.ts";

/**
 * The report's final exit. Every path (local fallback and AI summary) must pass
 * through here: the AI body is model output and never reaches
 * renderMarkdownReport, so redacting per-source left it unredacted.
 */
export function redactReportMarkdown(markdown: string): string {
	return redactText(markdown);
}

export async function buildDailyReport(rawArgs = "", runtime: BuildDailyRuntime = {}): Promise<BuildDailyResult> {
	const options = runtime.options || parseDailyArgs(rawArgs, runtime.now || new Date());
	const locale = detectLocale();
	const report = await generateDailyReportModel({
		date: options.date,
		window: options.window,
		project: options.project,
		currentCwd: runtime.currentCwd || "",
		sessionRoot: resolveSessionRoot({
			sessionRoot: runtime.sessionRoot,
			sessionManager: runtime.ctx?.sessionManager,
			cwd: runtime.ctx?.cwd,
			projectTrusted: runtime.ctx?.isProjectTrusted?.(),
		}),
		now: runtime.now,
	});
	const fallbackMarkdown = renderMarkdownReport(report, locale);
	if (!runtime.ctx) {
		return { options, report, markdown: redactReportMarkdown(fallbackMarkdown), source: "fallback", errors: [] };
	}
	const aiResult = await summarizeReportWithAI(report, runtime.ctx, locale);
	// Errors reach the same two user-visible exits as the body (ui.notify and
	// message details), so they are redacted at the same point as the markdown.
	const errors = (aiResult.errors || []).map((entry) => redactText(entry));
	const diagnostic = errors.length > 0 ? `\n\n---\n\n> pi-daily AI summary fallback: ${errors.join("; ")}` : "";
	const markdown = redactReportMarkdown(aiResult.markdown || `${fallbackMarkdown.trim()}${diagnostic}\n`);
	return {
		options,
		report,
		markdown,
		source: aiResult.source,
		model: aiResult.model,
		errors,
	};
}

export async function saveDailyReport(markdown: string, date: string, outputPath = ""): Promise<string> {
	const targetPath = outputPath || getDefaultReportPath(date);
	await fs.mkdir(path.dirname(targetPath), { recursive: true });
	await fs.writeFile(targetPath, markdown, "utf8");
	return targetPath;
}
