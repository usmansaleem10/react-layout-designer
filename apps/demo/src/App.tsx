import {
  isLayoutEqual,
  isValid,
  LayoutDesigner,
  useLayoutHistory,
  validate,
  type Density,
  type LayoutSection,
} from '@usmansaleem10/react-layout-designer';
import { Check, ExternalLink, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { brands } from './brands';
import { Field, Segmented, Toggle } from './Controls';
import { labReport } from './presets/labReport';
import { prescription } from './presets/prescription';
import type { DocumentPreset } from './presets/types';
import { urduLabels } from './urdu';

const presets: DocumentPreset[] = [prescription, labReport];

function readParam(name: string) {
  return new URLSearchParams(window.location.search).get(name);
}

function useDarkMode() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('rld-demo-theme', dark ? 'dark' : 'light');
  }, [dark]);
  return [dark, setDark] as const;
}

function Designer({
  preset,
  dark,
  brandId,
  rtl,
  density,
}: {
  preset: DocumentPreset;
  dark: boolean;
  brandId: string;
  rtl: boolean;
  density: Density;
}) {
  const [saved, setSaved] = useState<LayoutSection[]>(preset.layout);
  const history = useLayoutHistory(preset.layout);
  const brand = brands.find((b) => b.id === brandId) ?? brands[0];
  const theme = dark ? brand?.dark : brand?.light;
  const issues = validate(history.value, preset.definitions);
  const dirty = !isLayoutEqual(history.value, saved);

  return (
    <>
      <LayoutDesigner
        aria-label={`${preset.name} layout`}
        definitions={preset.definitions}
        value={history.value}
        onChange={history.set}
        history={history}
        baseline={saved}
        sampleData={preset.sampleData}
        defaultTarget={readParam('target') === 'ui' ? 'ui' : 'print'}
        dir={rtl ? 'rtl' : 'ltr'}
        // The sample documents are in English, so they stay left to right.
        documentDir="ltr"
        labels={rtl ? urduLabels : undefined}
        theme={theme}
        density={density}
      />

      <div className="border-border bg-card mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
        <p className="text-muted-foreground text-xs">
          {isValid(issues)
            ? 'The layout is valid and ready to save.'
            : 'Fix the problems shown in the list before saving.'}
        </p>
        <button
          type="button"
          disabled={!dirty || !isValid(issues)}
          onClick={() => setSaved(history.value)}
          style={{ background: theme?.colorPrimary, color: theme?.colorPrimaryForeground }}
          className="bg-primary text-primary-foreground focus-visible:ring-ring focus-visible:ring-offset-background inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50"
        >
          <Check className="size-4" aria-hidden />
          Save layout
        </button>
      </div>

      <details className="border-border bg-card mt-4 rounded-xl border">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium select-none">
          Layout JSON{' '}
          <span className="text-muted-foreground font-normal">(what onChange returns)</span>
        </summary>
        <pre className="border-border text-muted-foreground max-h-96 overflow-auto border-t px-4 py-3 font-mono text-xs leading-relaxed">
          {JSON.stringify(history.value, null, 2)}
        </pre>
      </details>
    </>
  );
}

export function App() {
  const [dark, setDark] = useDarkMode();
  const [presetId, setPresetId] = useState(readParam('preset') ?? prescription.id);
  const [brandId, setBrandId] = useState(readParam('brand') ?? 'blue');
  const [rtl, setRtl] = useState(readParam('dir') === 'rtl');
  const [density, setDensity] = useState<Density>(
    readParam('density') === 'compact' ? 'compact' : 'comfortable',
  );
  const preset = presets.find((p) => p.id === presetId) ?? prescription;

  return (
    <div className="min-h-dvh">
      <header className="border-border bg-card/80 border-b backdrop-blur">
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
          <div className="me-auto">
            <h1 className="text-[0.95rem] font-semibold tracking-tight">react-layout-designer</h1>
            <p className="text-muted-foreground text-xs">
              Arrange document sections for paper and screen. Built for white-label hospital
              prescriptions and reports.
            </p>
          </div>
          <a
            href="https://github.com/usmansaleem10/react-layout-designer"
            className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
          >
            Source on GitHub
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </div>
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center gap-x-5 gap-y-2 px-4 pb-3 sm:px-6">
          <Field label="Document">
            <Segmented
              label="Document"
              value={preset.id}
              onChange={setPresetId}
              options={presets.map((p) => ({ value: p.id, label: p.name }))}
            />
          </Field>
          <Field label="Brand">
            <Segmented
              label="Brand"
              value={brandId}
              onChange={setBrandId}
              options={brands.map((b) => ({
                value: b.id,
                title: `${b.name} brand`,
                label: (
                  <>
                    <span
                      aria-hidden
                      className="size-2.5 rounded-full"
                      style={{ background: b.swatch }}
                    />
                    {b.name}
                  </>
                ),
              }))}
            />
          </Field>
          <Field label="Density">
            <Segmented
              label="Density"
              value={density}
              onChange={setDensity}
              options={[
                { value: 'comfortable', label: 'Comfortable' },
                { value: 'compact', label: 'Compact' },
              ]}
            />
          </Field>
          <Segmented
            label="Colour scheme"
            value={dark ? 'dark' : 'light'}
            onChange={(value) => setDark(value === 'dark')}
            options={[
              { value: 'light', title: 'Light', label: <Sun className="size-3.5" aria-hidden /> },
              { value: 'dark', title: 'Dark', label: <Moon className="size-3.5" aria-hidden /> },
            ]}
          />
          <Toggle label="Right to left (Urdu)" checked={rtl} onChange={setRtl} />
        </div>
      </header>

      <main className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6">
        <p className="text-muted-foreground mb-4 text-xs">{preset.description}</p>
        {/* Remount per document so history and the saved baseline start fresh. */}
        <Designer
          key={preset.id}
          preset={preset}
          dark={dark}
          brandId={brandId}
          rtl={rtl}
          density={density}
        />
      </main>
    </div>
  );
}
