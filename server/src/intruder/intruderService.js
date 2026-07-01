import { sendRequest } from '../repeater/repeaterService.js';
import { Payload } from '../models/Payload.js';
import { IntruderAttack } from '../models/IntruderAttack.js';
import { emit } from '../socket/socketManager.js';

function combinations(lists, prefix = []) {
  if (!lists.length) return [prefix];
  return lists[0].flatMap((value) => combinations(lists.slice(1), [...prefix, value]));
}

function inject(template, payloads) {
  let index = 0;
  return template.replace(/§[^§]*§|\{\{payload\}\}/g, () => payloads[index++] ?? payloads[payloads.length - 1] ?? '');
}

const activeAttacks = new Map();

export async function controlIntruder(attackId, action) {
  if (activeAttacks.has(attackId)) {
    activeAttacks.set(attackId, action);
  }
  const statusMap = { 'pause': 'paused', 'resume': 'running', 'stop': 'cancelled' };
  if (statusMap[action]) {
    await IntruderAttack.updateOne({ _id: attackId }, { status: statusMap[action] });
  }
}

export async function runIntruder({ attackId, request, wordlist = [], mode = 'sequential', user = null, workspaceId = null }) {
  activeAttacks.set(attackId, 'running');
  
  const payloadValues = Array.isArray(wordlist) ? wordlist.filter(Boolean) : String(wordlist).split(/\r?\n/).filter(Boolean);
  const attackPayloads = mode === 'cluster-bomb'
    ? combinations([payloadValues, payloadValues])
    : payloadValues.map((value) => [value]);

  const attack = await IntruderAttack.findById(attackId);
  if (!attack) return;

  const base = attack.baseRequest || {
    url: request.url,
    method: request.method || 'GET',
    headers: request.headers || {},
    body: request.body || ''
  };

  const room = workspaceId ? `workspace:${workspaceId}` : null;
  const baseline = null;
  const results = [];

  attack.progress.total = attackPayloads.length;
  await attack.save();

  // Create a payload entry for history if wordlist was passed directly
  if (payloadValues.length > 0) {
    await Payload.create({ name: `Intruder ${new Date().toISOString()}`, values: payloadValues, createdBy: user });
  }

  for (let i = 0; i < attackPayloads.length; i += 1) {
    let state = activeAttacks.get(attackId);
    if (state === 'stop') {
      emit('intruder:status', { attackId, status: 'cancelled' }, room);
      break;
    }
    while (state === 'pause') {
      await new Promise(r => setTimeout(r, 500));
      state = activeAttacks.get(attackId);
      if (state === 'stop') break;
    }
    if (state === 'stop') {
      emit('intruder:status', { attackId, status: 'cancelled' }, room);
      break;
    }

    const payload = attackPayloads[i];
    const url = inject(base.url, payload);
    const body = inject(base.body, payload);
    const headers = Object.fromEntries(Object.entries(base.headers).map(([key, value]) => [key, inject(String(value), payload)]));
    
    let sent, statusCode = 0, sizeBytes = 0, responseTimeMs = 0, status = 'success';
    try {
      sent = await sendRequest({ url, method: base.method, headers, body, user, source: 'intruder' });
      statusCode = sent.response.statusCode;
      sizeBytes = sent.response.sizeBytes;
      responseTimeMs = sent.response.responseTimeMs;
    } catch (e) {
      status = 'error';
      attack.progress.errors += 1;
    }

    const result = {
      payloads: payload,
      statusCode,
      responseTimeMs,
      sizeBytes,
      status,
      timestamp: new Date()
    };
    
    results.push(result);
    attack.progress.completed = i + 1;
    
    // Only save to DB periodically to avoid hammering it, or wait until the end
    if ((i + 1) % 10 === 0) {
      await IntruderAttack.updateOne({ _id: attackId }, { $push: { results: result }, $set: { 'progress.completed': i + 1, 'progress.errors': attack.progress.errors }});
    }

    emit('intruder:progress', { attackId, current: i + 1, total: attackPayloads.length, result }, room);
  }

  // Final save
  await IntruderAttack.updateOne(
    { _id: attackId },
    { 
      status: activeAttacks.get(attackId) === 'stop' ? 'cancelled' : 'completed',
      $set: { 'progress.completed': attack.progress.completed, 'progress.errors': attack.progress.errors },
      $push: { results: { $each: results.slice(results.length - (results.length % 10)) } }
    }
  );

  activeAttacks.delete(attackId);
  emit('intruder:status', { attackId, status: 'completed' }, room);

  return results;
}
