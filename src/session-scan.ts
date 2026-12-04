import { promises as fs } from "node:fs";
import { getAgentDir, parseArgs, SettingsManager, type ExtensionContext } from "@earendil-works/pi-coding-agent";
import path from "node:path";

import type { ParsedSession, ScanError, SessionEntry, SessionFile, SessionHeader } from "./types.ts";

export interface ScanSessionsOptions {
	sessionRoot?: string;
	files?: string[];
}

export interface ScanSessionsResult {
	sessionRoot: string;
	files: string[];
	sessions: SessionFile[];
	errors: ScanError[];
}

interface SessionRootOptions {
	sessionRoot?: string;
	sessionManager?: ExtensionContext["sessionManager"];
	agentDir?: string;
	cwd?: string;
	args?: string[];
	/** 项目设置是否已信任；未信任时不得读取项目的 sessionDir 设置。 */
	projectTrusted?: boolean;
}

export function resolveSessionRoot(options: SessionRootOptions = {}): string {
	if (options.sessionRoot) return options.sessionRoot;
	// The extension context exposes a read-only type. Pi 1.8 passes the actual manager.
	const manager = options.sessionManager;
	if (manager && "getCustomSessionDir" in manager && typeof manager.getCustomSessionDir === "function") {
		const custom = manager.getCustomSessionDir();
		if (custom) return path.resolve(custom);
	}
	const cwd = options.cwd ?? process.cwd();
	const override = parseArgs(options.args ?? process.argv.slice(2)).sessionDir || process.env.PI_CODING_AGENT_SESSION_DIR;
	const agentDir = options.agentDir ?? getAgentDir();
	const settings = override
		? SettingsManager.inMemory({ sessionDir: override })
		: SettingsManager.create(cwd, agentDir, { projectTrusted: options.projectTrusted ?? false });
	const custom = settings.getSessionDir();
	return custom ? path.resolve(cwd, custom) : path.resolve(agentDir, "sessions");
}

async function pathExists(targetPath: string): Promise<boolean> {
	try {
		await fs.access(targetPath);
		return true;
	} catch {
		return false;
	}
}

async function collectJsonlFiles(directory: string, files: string[] = []): Promise<string[]> {
	let entries: Array<{ name: string; isDirectory(): boolean; isFile(): boolean }> = [];
	try {
		entries = (await fs.readdir(directory, { withFileTypes: true })) as Array<{ name: string; isDirectory(): boolean; isFile(): boolean }>;
	} catch {
		return files;
	}

	for (const entry of entries) {
		const entryPath = path.join(directory, entry.name);
		if (entry.isDirectory()) {
			await collectJsonlFiles(entryPath, files);
			continue;
		}
		if (entry.isFile() && entry.name.endsWith(".jsonl")) {
			files.push(entryPath);
		}
	}
	return files;
}

export async function findSessionFiles(sessionRoot = resolveSessionRoot()): Promise<string[]> {
	if (!(await pathExists(sessionRoot))) {
		return [];
	}
	const files = await collectJsonlFiles(sessionRoot);
	return files.sort();
}

function toSessionEntry(value: unknown): SessionEntry {
	return value && typeof value === "object" ? (value as SessionEntry) : {};
}

export function parseSessionJsonl(content: string): ParsedSession {
	const entries: SessionEntry[] = [];
	const errors: ScanError[] = [];
	const lines = String(content).split(/\r?\n/);

	for (let index = 0; index < lines.length; index += 1) {
		const line = lines[index].trim();
		if (!line) {
			continue;
		}
		try {
			const entry = toSessionEntry(JSON.parse(line));
			if (entry.type !== "usage") entries.push(entry);
		} catch (error) {
			errors.push({ line: index + 1, error: error instanceof Error ? error.message : String(error) });
		}
	}

	const headerEntry = entries.find((entry) => entry?.type === "session") || null;
	const header = headerEntry ? (headerEntry as SessionHeader) : null;
	return { header, entries, errors };
}

export async function readSessionFile(file: string): Promise<SessionFile> {
	const content = await fs.readFile(file, "utf8");
	const parsed = parseSessionJsonl(content);
	return { file, ...parsed };
}

export async function scanSessions(options: ScanSessionsOptions = {}): Promise<ScanSessionsResult> {
	const sessionRoot = resolveSessionRoot(options);
	const files = options.files || (await findSessionFiles(sessionRoot));
	const sessions: SessionFile[] = [];
	const errors: ScanError[] = [];

	for (const file of files) {
		try {
			const session = await readSessionFile(file);
			sessions.push(session);
			for (const parseError of session.errors || []) {
				errors.push({ file, ...parseError });
			}
		} catch (error) {
			errors.push({ file, line: 0, error: error instanceof Error ? error.message : String(error) });
		}
	}

	return { sessionRoot, files, sessions, errors };
}
