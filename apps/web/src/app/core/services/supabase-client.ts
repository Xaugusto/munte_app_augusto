import { InjectionToken, type Provider } from '@angular/core';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { environment } from '../../../environments/environment';

export const SUPABASE_CLIENT = new InjectionToken<SupabaseClient>('SUPABASE_CLIENT');

export function criarSupabaseClient(): SupabaseClient {
  return createClient(environment.supabase.url, environment.supabase.publishableKey);
}

export function provideSupabaseClient(): Provider {
  return {
    provide: SUPABASE_CLIENT,
    useFactory: criarSupabaseClient,
  };
}
