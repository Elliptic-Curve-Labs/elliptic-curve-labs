// @vitest-environment jsdom
import React from 'react';
import {render,screen,fireEvent,waitFor,cleanup} from '@testing-library/react';
import {afterEach,describe,it,expect,vi} from 'vitest';
import {InferenceWorkbench} from './inference-workbench';
import type {InferenceResource} from '@/lib/domain/types';
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
const model={id:'test',providerModelId:'test/model',displayName:'Test model',providerId:'openrouter',inputPricePerMillion:1,outputPricePerMillion:2} as InferenceResource;
describe('Elysiumapi inference approval',()=>{it('waits for explicit approval before sending the key and prompt',async()=>{const fetcher=vi.fn().mockResolvedValue({ok:true,json:async()=>({text:'actual output'})});vi.stubGlobal('fetch',fetcher);render(React.createElement(InferenceWorkbench,{model,initialPrompt:'Hello'}));fireEvent.change(screen.getByLabelText('OpenRouter API key'),{target:{value:'sk-or-example'}});fireEvent.click(screen.getByText('Review request'));expect(fetcher).not.toHaveBeenCalled();fireEvent.click(screen.getByText('Confirm & run'));await waitFor(()=>expect(screen.getByText('actual output')).toBeTruthy());expect(fetcher).toHaveBeenCalledTimes(1);expect(fetcher.mock.calls[0][0]).toBe('/api/inference');});});
