import { describe, expect, it } from 'vitest';
import { generateSecret, openNote, redactText, sealNote } from './privacy-tools';
describe('local privacy tools', () => {
 it('removes supported identifiers without changing surrounding copy', () => { const r=redactText('Contact alex@example.com or +1 (415) 555-0198. Keep this idea.'); expect(r.text).not.toContain('alex@example.com'); expect(r.text).not.toContain('555-0198'); expect(r.text).toContain('Keep this idea.'); expect(r.count).toBe(2); });
 it('redacts EVM addresses and API key patterns',()=>{expect(redactText('0x1234567890abcdef1234567890abcdef12345678 sk-proj-abcdefghijklmnop1234').count).toBe(2)});
 it('exports randomized ciphertext and restores unicode exactly',async()=>{const note='Private 🌱 idea\nSecond line';const a=await sealNote(note,'a unique long passphrase');const b=await sealNote(note,'a unique long passphrase');expect(a).not.toContain(note);expect(a).not.toEqual(b);expect(await openNote(a,'a unique long passphrase')).toBe(note);});
 it('rejects incorrect passwords and modified ciphertext',async()=>{const a=await sealNote('A private note','a unique long passphrase');await expect(openNote(a,'wrong passphrase')).rejects.toThrow('Cannot unlock');const p=JSON.parse(a);p.ciphertext=(p.ciphertext[0]==='A'?'B':'A')+p.ciphertext.slice(1);await expect(openNote(JSON.stringify(p),'a unique long passphrase')).rejects.toThrow('Cannot unlock');});
 it('rejects unsupported and oversized files before key derivation',async()=>{await expect(openNote('{}','password')).rejects.toThrow('valid');await expect(openNote('x'.repeat(130001),'password')).rejects.toThrow('large');await expect(sealNote('note','short')).rejects.toThrow('12');});
 it('generates distinct 128-bit secrets',()=>{const a=generateSecret();expect(a).toMatch(/^[0-9a-f]{8}(-[0-9a-f]{8}){3}$/);expect(generateSecret()).not.toBe(a)});
});
