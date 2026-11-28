import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SESSION_API } from '@kx/api';
import { Alert, App, Brand, Btn, Empty, Icon, PageBody, SkipLink } from '@kx/components';

@Component({
  selector: 'kx-sign-in',
  imports: [Alert, App, Brand, Btn, Empty, Icon, PageBody, SkipLink],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.scss',
})
export default class SignIn {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(SESSION_API);
  protected readonly busy = signal(false);
  /**
   * The state and reference the address names now. The page stays on screen when only the query
   * changes (Back from the signed-out state to a guarded screen lands here again), so each is read
   * from every new query, never from a snapshot (L2-041 AC4).
   */
  protected readonly state = signal<string | null>(null);
  protected readonly reference = signal<string | null>(null);

  constructor() {
    const subscription = this.route.queryParamMap.subscribe((params) => {
      this.state.set(params.get('state'));
      this.reference.set(params.get('ref'));
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  protected start() {
    if (this.busy()) return;
    this.busy.set(true);
    window.location.assign(
      this.api.signInUrl(this.route.snapshot.queryParamMap.get('return') ?? '/'),
    );
  }
}
