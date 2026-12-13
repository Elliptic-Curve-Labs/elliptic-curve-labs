import { it,expect,vi } from 'vitest';
import { AgentMemory } from './memory';
it('binds ciphertext to agent and revokes session access',async()=>{
 const store=new Map<string,string>();vi.stubGlobal('localStorage',{setItem:(k:string,v:string)=>store.set(k,v),getItem:(k:string)=>store.get(k)??null,removeItem:(k:string)=>store.delete(k)});
 const m=new AgentMemory();await m.grant('a');await m.grant('b');await m.save('a','secret');expect(store.get('nito-state:a')).not.toContain('secret');expect(await m.load('a')).toBe('secret');store.set('nito-state:b',store.get('nito-state:a')!);await expect(m.load('b')).rejects.toThrow();m.revoke('a');await expect(m.load('a')).rejects.toThrow();vi.unstubAllGlobals();
});
