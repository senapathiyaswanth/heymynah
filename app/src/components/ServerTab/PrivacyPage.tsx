import { useTranslation } from 'react-i18next';
import { SettingSection } from './SettingRow';

/** Licenses of the downloadable models, as published on Hugging Face. */
const MODEL_LICENSES: Array<{ models: string; license: string; noteKey?: string }> = [
  { models: 'Qwen3-TTS, Qwen3 (personality)', license: 'Apache-2.0' },
  { models: 'LuxTTS', license: 'Apache-2.0' },
  { models: 'Chatterbox, Chatterbox Turbo', license: 'MIT' },
  { models: 'Kokoro 82M', license: 'Apache-2.0' },
  { models: 'Whisper', license: 'Apache-2.0 / MIT' },
  {
    models: 'HumeAI TADA',
    license: 'Llama 3.2 Community License',
    noteKey: 'settings.privacy.llamaNote',
  },
  { models: 'OmniVoice', license: 'Non-commercial', noteKey: 'settings.privacy.nonCommercialNote' },
];

export function PrivacyPage() {
  const { t } = useTranslation();
  const points = [
    'local',
    'webApp',
    'storage',
    'downloads',
    'customLlm',
    'updates',
    'consent',
  ] as const;

  return (
    <div className="max-w-2xl space-y-10">
      <SettingSection
        title={t('settings.privacy.title')}
        description={t('settings.privacy.description')}
      >
        <ul className="space-y-3 py-3 text-sm leading-relaxed">
          {points.map((key) => (
            <li key={key} className="flex gap-3">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                aria-hidden="true"
              />
              <span>{t(`settings.privacy.points.${key}`)}</span>
            </li>
          ))}
        </ul>
      </SettingSection>

      <SettingSection
        title={t('settings.privacy.licensesTitle')}
        description={t('settings.privacy.licensesDescription')}
      >
        <div className="overflow-x-auto py-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-2 pr-4 font-medium">{t('settings.privacy.model')}</th>
                <th className="py-2 font-medium">{t('settings.privacy.license')}</th>
              </tr>
            </thead>
            <tbody>
              {MODEL_LICENSES.map((row) => (
                <tr key={row.models} className="border-t border-border/60 align-top">
                  <td className="py-2 pr-4">{row.models}</td>
                  <td className="py-2">
                    {row.license}
                    {row.noteKey && (
                      <div className="text-xs text-muted-foreground">{t(row.noteKey)}</div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingSection>
    </div>
  );
}
