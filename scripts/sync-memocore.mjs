// Mirrors the .md files of the spec/ folder into a Memocore project.
// One memo per file; the memo title is the path inside spec/ (the sync key).
// Git is the source of truth: memos are created, updated and deleted to match.
//
// Env: MEMOCORE_API_KEY (mc_ck_...), MEMOCORE_PROJECT_ID, MEMOCORE_URL (optional).
// Flag: --dry-run prints the plan without writing.

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = (process.env.MEMOCORE_URL || 'https://memocore.ai').replace(/\/+$/, '') + '/api/v1';
const KEY = process.env.MEMOCORE_API_KEY;
const PROJECT = process.env.MEMOCORE_PROJECT_ID;
const SHA = (process.env.GITHUB_SHA || 'local').slice(0, 7);
const DRY = process.argv.includes('--dry-run');
const ROOT = path.resolve('spec');
const PAGE = 90;

if (!KEY || !PROJECT) {
	console.error('MEMOCORE_API_KEY and MEMOCORE_PROJECT_ID are required');
	process.exit(1);
}

async function api(method, url, body) {
	const res = await fetch(BASE + url, {
		method,
		headers: {
			Authorization: `Bearer ${KEY}`,
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
		body: body ? JSON.stringify(body) : undefined,
	});
	const text = await res.text();
	if (!res.ok) throw new Error(`${method} ${url} → ${res.status}: ${text.slice(0, 500)}`);
	return text ? JSON.parse(text) : null;
}

async function localFiles(dir = ROOT) {
	const out = [];
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...(await localFiles(full)));
		else if (entry.name.endsWith('.md')) out.push(path.relative(ROOT, full).split(path.sep).join('/'));
	}
	return out.sort();
}

async function remoteMemos() {
	const all = [];
	for (let skip = 0; ; skip += PAGE) {
		const qs = new URLSearchParams({ project_id: PROJECT, limit: String(PAGE), skip: String(skip) });
		const page = await api('GET', `/memos?${qs}`);
		const items = page.items ?? [];
		all.push(...items);
		if (items.length < PAGE) break;
	}
	return all.filter((m) => typeof m.title === 'string' && m.title.endsWith('.md'));
}

// First plain paragraph, without Markdown marks, up to 200 chars.
function previewOf(md) {
	const para = md
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.find((p) => p && !/^(#|```|[-*+] |\d+\. |\||>)/.test(p));
	if (!para) return '';
	const text = para
		.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[*_`~]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	return text.length > 200 ? text.slice(0, 199).trimEnd() + '…' : text;
}

const files = await localFiles();
const remote = await remoteMemos();
const byTitle = new Map();
const extra = [];
for (const m of remote) {
	if (byTitle.has(m.title)) extra.push(m);
	else byTitle.set(m.title, m);
}

const stats = { created: 0, updated: 0, unchanged: 0, deleted: 0 };
const changes = `Sync from git ${SHA}`;

for (const file of files) {
	const content = await readFile(path.join(ROOT, file), 'utf8');
	const body = { content, format: 'markdown', preview: previewOf(content), changes };
	const memo = byTitle.get(file);
	if (!memo) {
		console.log(`+ ${file}`);
		if (!DRY) await api('POST', '/memos', { project_id: PROJECT, title: file, ...body });
		stats.created++;
		continue;
	}
	byTitle.delete(file);
	const full = await api('GET', `/memos/${encodeURIComponent(memo.id)}`);
	const current = full.item ?? full;
	if (current.content === content && current.format === 'markdown' && current.preview === body.preview) {
		stats.unchanged++;
		continue;
	}
	console.log(`~ ${file}`);
	if (!DRY) await api('PUT', `/memos/${encodeURIComponent(memo.id)}`, body);
	stats.updated++;
}

// Memos whose file is gone from git, plus duplicates of one path.
for (const memo of [...byTitle.values(), ...extra]) {
	console.log(`- ${memo.title}`);
	if (!DRY) await api('DELETE', `/memos/${encodeURIComponent(memo.id)}`);
	stats.deleted++;
}

console.log(`${DRY ? '[dry run] ' : ''}created ${stats.created}, updated ${stats.updated}, unchanged ${stats.unchanged}, deleted ${stats.deleted}`);
