import { Injectable } from '@angular/core';
import type {
  CardData,
  CardSource,
  Dashboard,
  DashboardPage,
  DashboardsApi,
  NewCard,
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
}
