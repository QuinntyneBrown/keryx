import { Injectable } from '@angular/core';
import type { Dashboard, DashboardPage, DashboardsApi } from '@kx/api';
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
}
