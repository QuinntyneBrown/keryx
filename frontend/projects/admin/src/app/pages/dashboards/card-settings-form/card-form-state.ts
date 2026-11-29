import { computed, signal } from '@angular/core';
import type { CardSize, CardType } from '@kx/api';
import type { AlertItem } from '@kx/components';
import {
  CARD_CHOICE_GONE_MESSAGE,
  type CardFormErrors,
  type CardSettingValues,
  cardSettingDefaults,
  cardSettingsValidation,
  cardType,
} from '@kx/domain';

/**
 * What both card dialogs hold while staff fill the settings form (Card catalogue and data
 * design): the type, title, settings and size, each field's message once staff have tried to
 * save, the error summary, and the setting the API refused for as long as it holds that value.
 */
export class CardFormState {
  readonly type = signal<CardType>('events_list');
  readonly title = signal('');
  readonly settings = signal<CardSettingValues>({});
  readonly size = signal<CardSize>('small');
  /** Whether staff have tried to save: from then on each field's error follows its entry. */
  private readonly attempted = signal(false);
  private readonly refused = signal<{ name: string; value: string | number } | null>(null);

  readonly errors = computed<CardFormErrors>(() => {
    const errors: Record<string, string> = this.attempted()
      ? {
          ...cardSettingsValidation(this.type(), {
            title: this.title(),
            settings: this.settings(),
          }),
        }
      : {};
    const refused = this.refused();
    if (refused && !errors[refused.name] && this.settings()[refused.name] === refused.value) {
      errors[refused.name] = CARD_CHOICE_GONE_MESSAGE;
    }
    return errors;
  });

  /** The error summary's lines: each wrong field, by its label, in the form's order. */
  readonly summary = computed<readonly AlertItem[]>(() => {
    if (!this.attempted()) return [];
    const errors = this.errors();
    const fields = [
      { name: 'title', label: 'Title' },
      ...cardType(this.type()).settings.map((setting) => ({
        name: setting.name,
        label: setting.label,
      })),
    ];
    return fields
      .filter((field) => errors[field.name])
      .map((field) => ({ id: `card-${field.name}`, text: field.label }));
  });

  /** Starts the form for a type: its settings at their defaults, or at the values given. */
  start(type: CardType, settings: CardSettingValues = {}): void {
    this.type.set(type);
    this.settings.set(
      Object.fromEntries(
        Object.entries(cardSettingDefaults(type, settings)).map(([name, value]) => [
          name,
          String(value),
        ]),
      ),
    );
    this.attempted.set(false);
    this.refused.set(null);
  }

  /** Staff tried to save: the first wrong field's line, or null when every field is right. */
  attempt(): AlertItem | null {
    this.attempted.set(true);
    return this.summary()[0] ?? null;
  }

  /** The API refused a setting with `card_config_invalid`: it is marked until it is changed. */
  refuse(name: string): void {
    this.refused.set({ name, value: this.settings()[name] ?? '' });
  }

  /** The title to save: trimmed, or none for the made title. */
  savedTitle(): string | null {
    return this.title().trim() || null;
  }
}
