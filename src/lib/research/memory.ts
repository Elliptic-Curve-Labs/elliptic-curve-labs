// Session keys remain in memory only. Ciphertext persists; reloading destroys access.
export class AgentMemory {
  private keys = new Map<string, CryptoKey>();
  async grant(agent: string) { if (!this.keys.has(agent)) this.keys.set(agent, await crypto.subtle.generateKey({name:'AES-GCM',length:256}, false, ['encrypt','decrypt'])); }
  revoke(agent: string) { this.keys.delete(agent); localStorage.removeItem(`nito-state:${agent}`); }
  async save(agent: string, text: string) {
    const key = this.keys.get(agent); if (!key) throw new Error('Agent session has no access. Grant a new session key.');
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const bytes = await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(agent)},key,new TextEncoder().encode(text));
    const record = {iv:Array.from(iv),ciphertext:Array.from(new Uint8Array(bytes))};
    localStorage.setItem(`nito-state:${agent}`,JSON.stringify(record));
    return Array.from(new Uint8Array(bytes)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }
  async load(agent: string) {
    const key=this.keys.get(agent); if(!key)throw new Error('Session revoked or unavailable.');
    const raw=localStorage.getItem(`nito-state:${agent}`); if(!raw)throw new Error('No encrypted state for this agent.');
    const r=JSON.parse(raw);
    return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(r.iv),additionalData:new TextEncoder().encode(agent)},key,new Uint8Array(r.ciphertext)));
  }
}
