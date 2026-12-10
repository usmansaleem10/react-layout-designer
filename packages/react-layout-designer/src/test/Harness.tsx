import { useState } from 'react';
import { LayoutDesigner, type LayoutDesignerProps } from '../components/LayoutDesigner.js';
import { useLayoutHistory } from '../hooks/useLayoutHistory.js';
import type { LayoutSection } from '../model/types.js';
import { definitions, makeLayout } from './fixtures.js';

type HarnessProps = Partial<LayoutDesignerProps> & {
  initial?: LayoutSection[];
  withHistory?: boolean;
  onLayout?: (sections: LayoutSection[]) => void;
};

/** Wires the controlled designer to state (and optionally history) like an app would. */
export function Harness({ initial, withHistory = false, onLayout, ...props }: HarnessProps) {
  const [baseline] = useState(() => initial ?? makeLayout());
  const history = useLayoutHistory(baseline);
  return (
    <LayoutDesigner
      definitions={definitions}
      value={history.value}
      onChange={(next, meta) => {
        history.set(next, meta);
        onLayout?.(next);
      }}
      baseline={baseline}
      history={withHistory ? history : undefined}
      sampleData={{ patient: <p>Hamza Ali</p> }}
      {...props}
    />
  );
}
