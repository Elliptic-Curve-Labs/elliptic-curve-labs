// @vitest-environment jsdom
import React from 'react';
import {afterEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,screen} from '@testing-library/react';
import {QuantumBunker} from './quantum-bunker';
const cleanupKey=vi.hoisted(()=>vi.fn());
vi.mock('./quantum-sealed',()=>({QuantumSealed:()=>{React.useEffect(()=>cleanupKey,[]);return React.createElement('input',{'aria-label':'Session secret',defaultValue:''});}}));
afterEach(()=>{cleanup();vi.useRealTimers();cleanupKey.mockClear();});
it('unmounts private state on panic lock and returns an empty session',()=>{
 render(<QuantumBunker/>);fireEvent.change(screen.getByLabelText('Session secret'),{target:{value:'private draft'}});
 fireEvent.click(screen.getByText('Lock & clear now'));
 expect(screen.queryByLabelText('Session secret')).toBeNull();expect(cleanupKey).toHaveBeenCalledTimes(1);
 fireEvent.click(screen.getByText('Start fresh session'));
 expect((screen.getByLabelText('Session secret') as HTMLInputElement).value).toBe('');
});
it('locks after inactivity and optionally when hidden',()=>{
 vi.useFakeTimers();render(<QuantumBunker/>);
 fireEvent.change(screen.getByLabelText('Inactivity lock'),{target:{value:'1'}});
 act(()=>{vi.advanceTimersByTime(60000);});expect(screen.queryByLabelText('Session secret')).toBeNull();
 fireEvent.click(screen.getByText('Start fresh session'));fireEvent.click(screen.getByLabelText('Lock when tab is hidden'));
 Object.defineProperty(document,'hidden',{configurable:true,value:true});fireEvent(document,new Event('visibilitychange'));
 expect(screen.queryByLabelText('Session secret')).toBeNull();Object.defineProperty(document,'hidden',{configurable:true,value:false});
});
