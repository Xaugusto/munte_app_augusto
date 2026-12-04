import { environment } from '../../../environments/environment';

// API REST do Supabase (PostgREST): cada tabela é /rest/v1/<tabela>. Os services falam com ela
// pelo HttpClient, para toda requisição passar pelo authInterceptor (architecture.md §2.1).
export const API_URL = `${environment.supabase.url}/rest/v1`;

// API pública do ViaCEP, que dá o endereço de um CEP.
export const VIACEP_URL = 'https://viacep.com.br/ws';

// TODO #35: nome provisório do ponto na faculdade, até a lista real de pontos da RN02.
export const PONTO_NA_FACULDADE = 'Portão principal da UTFPR';
