#!/usr/bin/env node
// Exporta mensagens e anexos de canais do Discord (REST API v10), sem dependências.
// Uso: node --env-file=.env scripts/export-discord.mjs
// Env: DISCORD_TOKEN (obrigatório), GUILD_ID (opcional), CHANNELS, OUT_DIR

import { mkdir, writeFile, access, rename } from 'node:fs/promises';
import path from 'node:path';

const API = 'https://discord.com/api/v10';
const TOKEN = process.env.DISCORD_TOKEN?.trim();
const CHANNELS = (process.env.CHANNELS || 'manual-atk,manual-cm,manual-def,manual-gk')
  .split(',').map((s) => s.trim()).filter(Boolean);
const OUT_DIR = path.resolve(process.env.OUT_DIR || 'raw');
let GUILD_ID = process.env.GUILD_ID?.trim() || '';

if (!TOKEN) {
  console.error('Erro: DISCORD_TOKEN não definido.');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(route) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(API + route, {
      headers: { Authorization: `Bot ${TOKEN}`, 'User-Agent': 'DiscordBot (fss-ai-export, 1.0)' },
    });
    if (res.status === 429) {
      const body = await res.json().catch(() => ({}));
      const wait = Math.ceil((body.retry_after ?? 1) * 1000) + 100;
      console.warn(`  rate limit, aguardando ${wait}ms...`);
      await sleep(wait);
      continue;
    }
    if (res.status >= 500 && attempt < 5) {
      await sleep(1000 * attempt);
      continue;
    }
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`${res.status} ${res.statusText} em ${route}: ${text.slice(0, 300)}`);
    }
    return res.json();
  }
}

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

// Remove prefixos/decorações (ex.: "・manual-atk" -> "manual-atk")
function normName(name) {
  return String(name).normalize('NFKC').toLowerCase().replace(/[^a-z0-9_-]/g, '');
}

function safeName(name) {
  return String(name).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(0, 150);
}

async function download(url, dest, tries = 3) {
  let lastErr;
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const tmp = dest + '.part';
      await writeFile(tmp, buf);
      await rename(tmp, dest);
      return;
    } catch (err) {
      lastErr = err;
      if (i < tries) await sleep(1000 * i);
    }
  }
  throw lastErr;
}

async function findGuildChannels() {
  const guilds = await api('/users/@me/guilds');
  const candidates = GUILD_ID ? guilds.filter((g) => g.id === GUILD_ID) : guilds;
  if (GUILD_ID && candidates.length === 0) candidates.push({ id: GUILD_ID, name: GUILD_ID });

  let best = null;
  for (const g of candidates) {
    let channels;
    try { channels = await api(`/guilds/${g.id}/channels`); } catch (e) {
      console.warn(`  não foi possível listar canais de ${g.name}: ${e.message}`);
      continue;
    }
    const matched = CHANNELS.map((name) => channels.find((c) => normName(c.name) === normName(name)))
      .filter(Boolean)
      .map((c) => ({ ...c, slug: normName(c.name) }));
    if (!best || matched.length > best.matched.length) best = { guild: g, matched };
    if (matched.length === CHANNELS.length) break;
  }
  if (!best || best.matched.length === 0) {
    throw new Error(`Nenhum servidor com os canais: ${CHANNELS.join(', ')}`);
  }
  return best;
}

async function fetchAllMessages(channelId) {
  const all = [];
  let before;
  while (true) {
    const q = `?limit=100${before ? `&before=${before}` : ''}`;
    const batch = await api(`/channels/${channelId}/messages${q}`);
    if (!batch.length) break;
    all.push(...batch);
    before = batch[batch.length - 1].id;
    process.stdout.write(`\r  ${all.length} mensagens...`);
    if (batch.length < 100) break;
  }
  process.stdout.write('\n');
  // ordem cronológica (snowflakes crescem com o tempo)
  all.sort((a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1));
  return all;
}

async function exportChannel(channel) {
  console.log(`#${channel.name} (${channel.id})`);
  const dir = path.join(OUT_DIR, channel.slug);
  const mediaDir = path.join(dir, 'media');
  await mkdir(mediaDir, { recursive: true });

  const raw = await fetchAllMessages(channel.id);
  const stats = { channel: channel.slug, channel_name: channel.name, channel_id: channel.id, messages: raw.length, attachments: 0, downloaded: 0, skipped: 0, failed: 0, failures: [] };

  const messages = [];
  for (const m of raw) {
    // Mensagens encaminhadas guardam o conteúdo em message_snapshots
    const snap = m.message_snapshots?.[0]?.message;
    const allAttachments = [...(m.attachments || []), ...(snap?.attachments || [])];
    const allEmbeds = [...(m.embeds || []), ...(snap?.embeds || [])];
    const content = [m.content, snap?.content].filter(Boolean).join('\n\n');
    const attachments = [];
    const used = new Set();
    for (const a of allAttachments) {
      stats.attachments++;
      // Nomes repetidos na mesma mensagem (ex.: vários "image.png") recebem o id do anexo
      let fileName = `${m.id}_${safeName(a.filename)}`;
      if (used.has(fileName)) fileName = `${m.id}_${a.id}_${safeName(a.filename)}`;
      used.add(fileName);
      const dest = path.join(mediaDir, fileName);
      const rel = path.posix.join(channel.slug, 'media', fileName);
      if (await exists(dest)) {
        stats.skipped++;
      } else {
        try {
          await download(a.url, dest);
          stats.downloaded++;
        } catch (err) {
          stats.failed++;
          stats.failures.push({ message_id: m.id, filename: a.filename, error: String(err.message || err) });
        }
      }
      attachments.push({ file: rel, filename: a.filename, content_type: a.content_type ?? null });
    }

    messages.push({
      id: m.id,
      timestamp: m.timestamp,
      author: m.author ? (m.author.global_name || m.author.username) : null,
      pinned: !!m.pinned,
      reply_to: snap ? null : (m.message_reference?.message_id ?? null),
      forwarded: !!snap,
      content,
      attachments,
      embeds: allEmbeds.map((e) => ({
        url: e.url ?? null,
        title: e.title ?? null,
        description: e.description ?? null,
        image: e.image?.url ?? e.thumbnail?.url ?? null,
        video: e.video?.url ?? null,
      })),
    });
  }

  await writeFile(path.join(dir, 'messages.json'), JSON.stringify(messages, null, 2));
  console.log(`  ${stats.messages} msgs, ${stats.attachments} anexos (${stats.downloaded} baixados, ${stats.skipped} já existiam, ${stats.failed} falhas)`);
  return stats;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const { guild, matched } = await findGuildChannels();
  console.log(`Servidor: ${guild.name} (${guild.id})`);
  const missing = CHANNELS.filter((n) => !matched.some((c) => c.slug === normName(n)));
  if (missing.length) console.warn(`Canais não encontrados: ${missing.join(', ')}`);

  const report = { exported_at: new Date().toISOString(), guild: { id: guild.id, name: guild.name }, missing_channels: missing, channels: [], totals: { messages: 0, attachments: 0, downloaded: 0, skipped: 0, failed: 0 } };

  for (const ch of matched) {
    try {
      const s = await exportChannel(ch);
      report.channels.push(s);
      for (const k of Object.keys(report.totals)) report.totals[k] += s[k];
    } catch (err) {
      console.error(`  erro em #${ch.name}: ${err.message}`);
      report.channels.push({ channel: ch.slug, channel_id: ch.id, error: err.message });
    }
  }

  await writeFile(path.join(OUT_DIR, '_export-report.json'), JSON.stringify(report, null, 2));
  console.log(`\nRelatório: ${path.join(OUT_DIR, '_export-report.json')}`);
}

main().catch((err) => {
  console.error('Falha:', err.message);
  process.exit(1);
});
