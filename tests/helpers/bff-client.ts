export class BffClient {
  cookies = new Map<string, string>();
  csrf = '';
  constructor(public origin: string) {
    if (!['127.0.0.1', 'localhost'].includes(new URL(origin).hostname))
      throw new Error('Test client requires loopback');
  }
  async request(
    path: string,
    options: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
  ) {
    const res = await fetch(`${this.origin}/api/v1${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Origin: this.origin,
        Cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '),
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(this.csrf ? { 'X-CSRF-Token': this.csrf } : {}),
        ...options.headers,
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
    for (const raw of res.headers.getSetCookie()) {
      const [name, ...value] = raw.split(';')[0].split('=');
      if (raw.includes('Max-Age=0')) this.cookies.delete(name);
      else this.cookies.set(name, value.join('='));
    }
    return res;
  }
  async login(username: string, password: string) {
    const bootstrap = await (await this.request('/auth/csrf')).json();
    this.csrf = bootstrap.csrf_token;
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: { username, password },
    });
    const session = await response.json();
    if (!response.ok) throw new Error(`Login failed: ${response.status}`);
    this.csrf = session.csrf_token;
    return session;
  }
}
