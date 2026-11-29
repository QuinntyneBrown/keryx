import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';

/**
 * The button (docs/design-system/components/btn.html). With an `href` it is a link drawn as a
 * button, because it navigates: a plain click emits `navigate` with the `href` so the app follows
 * it with its router, and any other click is left to the browser. Without one it is a `button`
 * that emits `activated`.
 */
@Component({
  selector: 'kx-btn',
  imports: [NgTemplateOutlet],
  templateUrl: './btn.html',
  styleUrl: './btn.scss',
})
export class Btn {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Where it leads. With one it is a link; `disabled`, `busy` and `label` then do not apply. */
  readonly href = input<string>();
  readonly variant = input<'default' | 'primary' | 'ghost' | 'danger' | 'danger-solid'>('default');
  readonly small = input(false, { transform: booleanAttribute });
  readonly block = input(false, { transform: booleanAttribute });
  readonly grow = input(false, { transform: booleanAttribute });
  /** The name of an icon-only button: it is drawn square. */
  readonly label = input<string>();
  /**
   * A fuller name for a button with visible text, which the name begins with ("Mute “Source timed
   * out” for Covenant Cycling"), when its text alone does not say which row it acts on.
   */
  readonly name = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly busy = input(false, { transform: booleanAttribute });
  /**
   * Unavailable but still focusable, so its reason is read (`aria-disabled="true"`): pressing it
   * emits nothing. The reason is the element `describedBy` names.
   */
  readonly unavailable = input(false, { transform: booleanAttribute });
  /** The id of the element that describes it, such as an unavailable button's reason. */
  readonly describedBy = input<string>();
  /** A toggle's state, as `aria-pressed` ("Edit layout" / "Done"); none for a plain button. */
  readonly pressed = input<boolean>();
  /** It opens a menu (`aria-haspopup`), as a labelled menu's button does. */
  readonly haspopup = input<'menu' | null>(null);
  /** Whether what it opens is open (`aria-expanded`); null when it opens nothing. */
  readonly expanded = input<boolean | null>(null);
  /** Submits the form it is in: Enter in a field presses it too. */
  readonly submit = input(false, { transform: booleanAttribute });
  /** The id of the form it submits when it sits outside it, as a save bar's button does. */
  readonly form = input<string>();
  readonly activated = output<void>();
  /** A plain click on the link: the `href` to follow without loading the document again. */
  readonly navigate = output<string>();
  protected readonly classes = computed(() =>
    [
      'btn',
      this.variant() === 'default' ? '' : 'btn--' + this.variant(),
      this.small() && 'btn--sm',
      this.block() && 'btn--block',
      this.grow() && 'btn--grow',
      this.label() && 'btn--icon',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** The button or link itself, which a menu is placed against. */
  get element(): HTMLElement {
    return this.host.nativeElement.querySelector<HTMLElement>('.btn') as HTMLElement;
  }

  /** Moves focus to it, as when a dialog it opened closes. */
  focus(): void {
    this.host.nativeElement.querySelector<HTMLElement>('.btn')?.focus();
  }

  protected press(): void {
    if (!this.unavailable()) this.activated.emit();
  }

  protected follow(event: MouseEvent, href: string): void {
    // A new tab, a new window or a download is the browser's to do.
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.navigate.emit(href);
  }
}
