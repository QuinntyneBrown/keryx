import { Injectable } from '@angular/core';
import type { CardData, Dashboard, DashboardPage, DashboardsApi } from '@kx/api';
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
}
