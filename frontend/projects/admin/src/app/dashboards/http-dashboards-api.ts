import { Injectable } from '@angular/core';
import type {
  CardChanges,
  CardData,
  CardSource,
  Dashboard,
  DashboardPage,
  DashboardsApi,
  LayoutEntry,
  NewCard,
  NewDashboard,
  Region,
} from '@kx/api';
import { antiforgeryToken } from '../session/antiforgery';
import { readJson } from '../session/read-json';

/** Dashboards over fetch, with the staff session's cookie (ADR 0005). */
@Injectable()
export class HttpDashboardsApi implements DashboardsApi {
  list(signal: AbortSignal): Promise<DashboardPage> {
    return readJson<DashboardPage>('/admin/v1/dashboards?page=1&page_size=20', signal);
  }

  get(id: string, signal: AbortSignal): Promise<Dashboard> {
    return readJson<Dashboard>(`/admin/v1/dashboards/${encodeURIComponent(id)}`, signal);
  }

  async create(dashboard: NewDashboard, signal: AbortSignal): Promise<Dashboard> {
    const token = await antiforgeryToken(signal);
    return readJson<Dashboard>('/admin/v1/dashboards', signal, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': token },
      body: JSON.stringify(dashboard),
    });
  }

  rename(id: string, name: string, version: number, signal: AbortSignal): Promise<Dashboard> {
    return this.change(`/admin/v1/dashboards/${encodeURIComponent(id)}`, 'PATCH', version, signal, {
      name,
    });
  }

  async setDefault(id: string, signal: AbortSignal): Promise<Dashboard> {
    const token = await antiforgeryToken(signal);
    return readJson<Dashboard>(`/admin/v1/dashboards/${encodeURIComponent(id)}/default`, signal, {
      method: 'POST',
      headers: { 'X-XSRF-TOKEN': token },
    });
  }

  async remove(id: string, signal: AbortSignal): Promise<string> {
    const token = await antiforgeryToken(signal);
    const answer = await readJson<{ default_id: string }>(
      `/admin/v1/dashboards/${encodeURIComponent(id)}`,
      signal,
      { method: 'DELETE', headers: { 'X-XSRF-TOKEN': token } },
    );
    return answer.default_id;
  }

  cardData(id: string, cardId: string, signal: AbortSignal): Promise<CardData> {
    return readJson<CardData>(
      `/admin/v1/dashboards/${encodeURIComponent(id)}/cards/${encodeURIComponent(cardId)}/data`,
      signal,
    );
  }

  async addCard(
    id: string,
    card: NewCard,
    version: number,
    signal: AbortSignal,
  ): Promise<Dashboard> {
    const token = await antiforgeryToken(signal);
    return readJson<Dashboard>(`/admin/v1/dashboards/${encodeURIComponent(id)}/cards`, signal, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'If-Match': `"${version}"`,
        'X-XSRF-TOKEN': token,
      },
      body: JSON.stringify(card),
    });
  }

  async updateCard(
    id: string,
    cardId: string,
    changes: CardChanges,
    version: number,
    signal: AbortSignal,
  ): Promise<Dashboard> {
    return this.change(
      `${this.cards(id)}/${encodeURIComponent(cardId)}`,
      'PATCH',
      version,
      signal,
      changes,
    );
  }

  removeCard(id: string, cardId: string, version: number, signal: AbortSignal): Promise<Dashboard> {
    return this.change(
      `${this.cards(id)}/${encodeURIComponent(cardId)}`,
      'DELETE',
      version,
      signal,
    );
  }

  async regions(signal: AbortSignal): Promise<Region[]> {
    return (await readJson<{ items: Region[] }>('/admin/v1/regions', signal)).items;
  }

  async sources(signal: AbortSignal): Promise<CardSource[]> {
    const page = await readJson<{ items: { id: string; organization_name: string }[] }>(
      '/admin/v1/sources?page=1&page_size=100',
      signal,
    );
    return page.items.map((source) => ({ id: source.id, name: source.organization_name }));
  }

  saveLayout(
    id: string,
    layout: readonly LayoutEntry[],
    version: number,
    signal: AbortSignal,
  ): Promise<Dashboard> {
    return this.change(
      `/admin/v1/dashboards/${encodeURIComponent(id)}/layout`,
      'PUT',
      version,
      signal,
      { cards: layout },
    );
  }

  private cards(id: string): string {
    return `/admin/v1/dashboards/${encodeURIComponent(id)}/cards`;
  }

  /** A change, made from the dashboard at `version` (sent as `If-Match`), with its token. */
  private async change(
    url: string,
    method: 'POST' | 'PATCH' | 'PUT' | 'DELETE',
    version: number,
    signal: AbortSignal,
    body?: unknown,
  ): Promise<Dashboard> {
    const token = await antiforgeryToken(signal);
    const headers: Record<string, string> = { 'If-Match': `"${version}"`, 'X-XSRF-TOKEN': token };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    return readJson<Dashboard>(url, signal, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  }
}
