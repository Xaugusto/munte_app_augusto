import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { environment as environmentDevelopment } from '../../../environments/environment.development';
import { provideSupabaseClient, SUPABASE_CLIENT } from './supabase-client';

const createClient = vi.hoisted(() =>
  vi.fn((url: string, chave: string) => ({ cliente: 'mockado', url, chave })),
);

vi.mock('@supabase/supabase-js', () => ({ createClient }));

describe('supabase-client', () => {
  beforeEach(() => {
    createClient.mockClear();
  });

  it('o factory lê environment.supabase.url e environment.supabase.publishableKey', async () => {
    vi.resetModules();
    const { criarSupabaseClient } = await import('./supabase-client');

    criarSupabaseClient();

    expect(createClient).toHaveBeenCalledTimes(1);
    expect(createClient).toHaveBeenCalledWith(
      environment.supabase.url,
      environment.supabase.publishableKey,
    );
  });

  it('o provider pode ser substituído por um cliente falso sem chamar createClient', () => {
    const clienteFalso = {
      auth: {
        signInWithOtp: vi.fn(),
        getSession: vi.fn(),
        onAuthStateChange: vi.fn(),
        signOut: vi.fn(),
      },
    };

    TestBed.configureTestingModule({
      providers: [
        provideSupabaseClient(),
        { provide: SUPABASE_CLIENT, useValue: clienteFalso },
      ],
    });

    expect(TestBed.inject(SUPABASE_CLIENT)).toBe(clienteFalso);
    expect(createClient).not.toHaveBeenCalled();
  });

  it.each([environment, environmentDevelopment])(
    'nenhuma chave sb_secret_ aparece nos environments usados pelo client',
    (ambiente) => {
      expect(ambiente.supabase.url).not.toContain('sb_secret_');
      expect(ambiente.supabase.publishableKey).not.toContain('sb_secret_');
      expect(ambiente.supabase.publishableKey).toContain('sb_publishable_');
    },
  );
});
