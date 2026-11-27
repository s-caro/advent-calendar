// Progress storage in Cloudflare KV (or the in-memory/file KV used locally).
// Real progress:  progress:<user>
// Test progress:  test:<user>   (admin test mode, can be wiped any time)

export function emptyProgress() {
  return { solved: {}, attempts: {}, unlocked: [] };
}

function key(user, test) {
  return `${test ? 'test' : 'progress'}:${user}`;
}

export async function getProgress(kv, user, test = false) {
  const raw = await kv.get(key(user, test));
  if (!raw) return emptyProgress();
  try {
    return { ...emptyProgress(), ...JSON.parse(raw) };
  } catch {
    return emptyProgress();
  }
}

export async function saveProgress(kv, user, test, progress) {
  await kv.put(key(user, test), JSON.stringify(progress));
}

export async function deleteProgress(kv, user, test) {
  await kv.delete(key(user, test));
}
