export interface SimklAuth {
  access_token: string;
  client_id: string;
  refresh_token?: string;
  expires_at?: number;
}

export type SimklAuthFlow = 'v1' | 'v2';

export interface SimklPreAuth {
  code?: string;
  client_id?: string;
  flow?: SimklAuthFlow;
  user_code?: string;
  device_code?: string;
  verification_uri?: string;
  verification_uri_complete?: string;
  interval?: number;
}

export interface SimklCodeResult {
  flow: SimklAuthFlow;
  client_id: string;
  user_code: string;
  device_code?: string;
  verification_uri: string;
  verification_uri_complete?: string;
  verification_url?: string;
  expires_in?: number;
  interval?: number;
}

export type SimklPollResult =
  | {
      status: 'ok';
      auth: SimklAuth;
    }
  | {
      status: 'pending';
    }
  | {
      status: 'expired';
    };
