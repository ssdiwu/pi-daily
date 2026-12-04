import assert from 'node:assert/strict';
import test from 'node:test';

import { buildDailyReport, redactReportMarkdown } from '../src/daily.ts';

const sessions = [
	{
		file: '/tmp/session.jsonl',
		header: { type: 'session', id: 's1', cwd: '/repo/pi-daily' },
		entries: [
			{ type: 'message', timestamp: '2026-06-12T09:00:00.000Z', message: { role: 'user', content: '实现日报 MVP' } },
		],
	},
];

test('buildDailyReport can use injected session root data', async (t) => {
	const previousLocale = process.env.PI_LOCALE;
	process.env.PI_LOCALE = 'zh-CN';
	t.after(() => {
		if (previousLocale === undefined) delete process.env.PI_LOCALE;
		else process.env.PI_LOCALE = previousLocale;
	});
	const now = new Date('2026-06-24T06:37:30');
	const { report, markdown } = await buildDailyReport('2026-06-12', {
		currentCwd: '/repo/pi-daily',
		sessionRoot: '/does/not/matter',
		now,
	});
	assert.equal(report.date, '2026-06-12');
	assert.equal(report.generatedAt, '2026-06-24 06:37:30');
	assert.match(markdown, /生成时间：2026-06-24 06:37:30/);
});

const SECRET = 'sk-proj-abcdefghijklmnopqrstuvwxyz123456';

test('redactReportMarkdown strips secrets from an AI-style report body', () => {
	const aiBody = [
		'## 今日概览',
		'',
		`调试时把 \`OPENAI_API_KEY=${SECRET}\` 写进了 .env。`,
		'请求头是 `Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.abc.def`。',
		'AWS: AKIAIOSFODNN7EXAMPLE',
	].join('\n');

	const out = redactReportMarkdown(aiBody);
	assert.doesNotMatch(out, new RegExp(SECRET));
	assert.doesNotMatch(out, /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9/);
	assert.doesNotMatch(out, /AKIAIOSFODNN7EXAMPLE/);
	assert.match(out, /\[REDACTED\]/);
	assert.match(out, /## 今日概览/, 'markdown structure survives redaction');
	assert.equal(redactReportMarkdown(out), out, 'redaction is idempotent');
});

test('buildDailyReport redacts secrets that surface on the AI path', async () => {
	const previousLocale = process.env.PI_LOCALE;
	process.env.PI_LOCALE = 'zh-CN';
	try {
		const { markdown, errors, source } = await buildDailyReport('2026-06-12', {
			currentCwd: '/repo/pi-daily',
			sessionRoot: '/does/not/matter',
			now: new Date('2026-06-24T06:37:30'),
			ctx: {
				model: { provider: 'test', id: 'model' },
				modelRegistry: {
					getApiKeyAndHeaders: async () => { throw new Error(`bad credential ${SECRET}`); },
				},
			},
		});

		assert.equal(source, 'fallback');
		assert.ok(errors.length > 0, 'the AI failure is reported');
		assert.doesNotMatch(markdown, new RegExp(SECRET), 'AI-path text must not leak the secret into the report');
		assert.match(markdown, /\[REDACTED\]/);
		// errors reaches ui.notify and message details, not just the body.
		assert.ok(errors.every((e) => !e.includes(SECRET)), `errors must be redacted too: ${JSON.stringify(errors)}`);
		assert.ok(errors.some((e) => e.includes('[REDACTED]')), 'the redaction marker survives in errors');
	} finally {
		if (previousLocale === undefined) delete process.env.PI_LOCALE;
		else process.env.PI_LOCALE = previousLocale;
	}
});

test('redaction keeps URL query structure intact', () => {
	// An api_key/token parameter must be redacted without swallowing the
	// sibling parameters or the closing paren of a markdown link.
	const input = '[板](https://x.test/a?token=abc123&page=2)';
	const out = redactReportMarkdown(input);

	assert.doesNotMatch(out, /abc123/, 'secret value is removed');
	assert.match(out, /\[REDACTED\]/);
	assert.match(out, /&page=2\)/, 'sibling query parameter and closing paren survive');
	assert.equal(out, '[板](https://x.test/a?token=[REDACTED]&page=2)');
});

test('redaction still removes a bare api key assignment', () => {
	const out = redactReportMarkdown(`OPENAI_API_KEY=${SECRET}`);
	assert.doesNotMatch(out, new RegExp(SECRET));
	assert.equal(out, 'OPENAI_API_KEY=[REDACTED]');
});
