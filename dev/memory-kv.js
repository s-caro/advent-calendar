// A tiny stand-in for Cloudflare KV used by the local dev server and the tests.
import fs from 'node:fs';

export class MemoryKV {
  constructor(file = null) {
    this.file = file;
    this.map = new Map();
    if (file && fs.existsSync(file)) {
      for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(file, 'utf8')))) this.map.set(k, v);
    }
  }
  _save() {
    if (this.file) fs.writeFileSync(this.file, JSON.stringify(Object.fromEntries(this.map), null, 2));
  }
  async get(key) {
    const e = this.map.get(key);
    if (!e) return null;
    if (e.exp && e.exp < Date.now()) { this.map.delete(key); return null; }
    return e.value;
  }
  async put(key, value, opts = {}) {
    this.map.set(key, { value: String(value), exp: opts.expirationTtl ? Date.now() + opts.expirationTtl * 1000 : null });
    this._save();
  }
  async delete(key) {
    this.map.delete(key);
    this._save();
  }
}
