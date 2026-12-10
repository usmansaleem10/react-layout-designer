import type { DocumentPreset } from './types';
import { section } from './types';
import { Fields, Muted, Table } from './ui';

/** A laboratory report header and results, to show the designer is not prescription-specific. */
export const labReport: DocumentPreset = {
  id: 'lab-report',
  name: 'Lab report',
  description: 'Complete blood count report with specimen details and sign-off.',
  definitions: [
    {
      key: 'lab_header',
      label: 'Laboratory header',
      locked: 'Identifies the accredited laboratory.',
      paediatricOnly: false,
    },
    {
      key: 'patient',
      label: 'Patient details',
      locked: 'Required to identify the patient.',
      paediatricOnly: false,
    },
    { key: 'referrer', label: 'Referred by', locked: null, paediatricOnly: false },
    { key: 'specimen', label: 'Specimen', locked: null, paediatricOnly: false },
    {
      key: 'results',
      label: 'Results',
      locked: 'The report exists to show its results.',
      paediatricOnly: false,
    },
    { key: 'interpretation', label: 'Interpretation', locked: null, paediatricOnly: false },
    {
      key: 'verified_by',
      label: 'Verified by',
      locked: 'Results are only valid once verified by a pathologist.',
      paediatricOnly: false,
    },
  ],
  layout: [
    section('lab_header', '', 1, { print: { align: 'center' } }),
    section('patient', 'Patient', 2),
    section('referrer', 'Referred by', 3, { ui: { show: false } }),
    section('specimen', 'Specimen', 4),
    section('results', 'Complete blood count', 5),
    section('interpretation', 'Interpretation', 6, { print: { heightMm: 18 } }),
    section('verified_by', '', 7, { print: { align: 'right', heightMm: 20 } }),
    section('disclaimer', '', 8, {
      type: 'static',
      text: 'Results relate only to the specimen received. Reference ranges are for children aged 6 to 12 years.',
      ui: { show: false },
      print: { align: 'center' },
    }),
  ],
  sampleData: {
    lab_header: (
      <div>
        <p className="text-[1.4em] font-semibold tracking-tight">Al-Noor Diagnostic Laboratory</p>
        <p className="opacity-70">Haematology · Report No. LAB-2026-118204</p>
      </div>
    ),
    patient: (
      <Fields
        items={[
          ['Name', 'Hamza Ali'],
          ['MRN', 'MR-00045678'],
          ['Age / Sex', '6 y · Male'],
        ]}
      />
    ),
    referrer: <p>Dr Ayesha Khan, Paediatric Outpatients</p>,
    specimen: (
      <Fields
        items={[
          ['Type', 'Whole blood (EDTA)'],
          ['Collected', '10 Dec 2026, 09:40'],
          ['Reported', '10 Dec 2026, 11:15'],
        ]}
      />
    ),
    results: (
      <Table
        head={['Test', 'Result', 'Unit', 'Reference range']}
        rows={[
          ['Haemoglobin', '12.1', 'g/dL', '11.5 – 15.5'],
          [
            'White cell count',
            <strong key="wbc" className="font-semibold">
              14.2 H
            </strong>,
            '× 10⁹/L',
            '4.5 – 13.5',
          ],
          ['Neutrophils', '72', '%', '40 – 70'],
          ['Platelets', '310', '× 10⁹/L', '150 – 450'],
        ]}
      />
    ),
    interpretation: (
      <p>
        Mild neutrophilic leucocytosis, consistent with an acute bacterial infection.{' '}
        <Muted>Correlate clinically.</Muted>
      </p>
    ),
    verified_by: (
      <div>
        <p className="font-semibold">Dr Bilal Ahmed</p>
        <p className="opacity-70">Consultant Haematologist</p>
      </div>
    ),
  },
};
