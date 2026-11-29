import { Component, computed, input, model } from '@angular/core';
import type { CardSize, CardType, Region } from '@kx/api';
import { ChoiceCard, ChoiceGrid, Field, FieldGrid, Input, Select } from '@kx/components';
import {
  ARTICLE_CATEGORIES,
  CARD_SIZES,
  type CardFormErrors,
  type CardSettingDefinition,
  type CardSettingValues,
  cardTitle,
  categoryName,
  shownSettings,
} from '@kx/domain';

/** A source the form offers: its id and its name. */
export interface CardSourceOption {
  readonly value: string;
  readonly label: string;
}

/** A setting as the form draws it: its definition and the options it offers now. */
interface ShownSetting {
  readonly setting: CardSettingDefinition;
  readonly options: readonly { value: string; label: string }[];
  readonly placeholder?: string;
}

/**
 * The settings form both card dialogs use (Card catalogue and data design), built from the card
 * catalogue for one type: "Title", whose hint names the title the card would be made, each
 * setting as a select in the catalogue's order with its default first, and "Size". The dialog
 * that holds it reads the regions and sources it offers.
 */
@Component({
  selector: 'kx-card-settings-form',
  imports: [ChoiceCard, ChoiceGrid, Field, FieldGrid, Input, Select],
  templateUrl: './card-settings-form.html',
  styleUrl: './card-settings-form.scss',
})
export class CardSettingsForm {
  readonly type = input.required<CardType>();
  readonly title = model('');
  /** The settings by wire name, each as its select holds it: a string. */
  readonly settings = model<CardSettingValues>({});
  readonly size = model<CardSize>('small');
  /** Each wrong field's message, by `title` or a setting's wire name. */
  readonly errors = input<CardFormErrors>({});
  readonly disabled = input(false);
  /** A source feed's source's name as the dashboard read gives it, for the made title. */
  readonly sourceName = input<string | undefined>(undefined);

  /** The regions in rank order, and a source feed's sources, as the dialog read them. */
  readonly regions = input<readonly Region[]>([]);
  readonly sources = input<readonly CardSourceOption[]>([]);

  protected readonly sizes = CARD_SIZES;

  /** The settings the type shows for its values, each with the options it offers. */
  protected readonly shown = computed<readonly ShownSetting[]>(() =>
    shownSettings(this.type(), this.settings()).map((setting) => this.withOptions(setting)),
  );

  /** "Optional. Left blank, the card is called “<made title>”." */
  protected readonly titleHelp = computed(() => {
    const settings = this.settings();
    const source = this.sources().find((option) => option.value === settings['source']);
    const made = cardTitle({
      type: this.type(),
      title: null,
      settings,
      source_name: source?.label ?? this.sourceName(),
    });
    return `Optional. Left blank, the card is called “${made}”.`;
  });

  protected value(name: string): string {
    return String(this.settings()[name] ?? '');
  }

  protected choose(name: string, value: string): void {
    this.settings.update((settings) => ({ ...settings, [name]: value }));
  }

  private withOptions(setting: CardSettingDefinition): ShownSetting {
    switch (setting.kind) {
      case 'region':
        return {
          setting,
          options: [
            ...setting.options,
            ...this.regions().map((region) => ({ value: region.slug, label: region.name })),
          ],
        };
      case 'category':
        return {
          setting,
          options: [
            ...setting.options,
            ...ARTICLE_CATEGORIES.map((slug) => ({ value: slug, label: categoryName(slug) })),
          ],
        };
      case 'source':
        return { setting, options: this.sources(), placeholder: 'Choose a source' };
      default:
        return { setting, options: setting.options };
    }
  }
}
