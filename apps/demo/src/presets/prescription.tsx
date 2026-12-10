import type { DocumentPreset } from './types';
import { section } from './types';
import { Fields, Muted, Table } from './ui';

/** A paediatric outpatient prescription. All people and numbers are fictional. */
export const prescription: DocumentPreset = {
  id: 'prescription',
  name: 'Paediatric prescription',
  description: 'Outpatient prescription for a six-year-old with tonsillopharyngitis.',
  definitions: [
    {
      key: 'letterhead',
      label: 'Hospital letterhead',
      locked: 'Identifies the issuing hospital on every prescription.',
      paediatricOnly: false,
    },
    {
      key: 'patient',
      label: 'Patient details',
      locked: 'Required to identify the patient.',
      paediatricOnly: false,
    },
    {
      key: 'allergies',
      label: 'Allergies',
      locked: 'Allergies must always be visible to whoever dispenses.',
      paediatricOnly: false,
    },
    { key: 'vitals', label: 'Vitals', locked: null, paediatricOnly: false },
    { key: 'growth', label: 'Growth', locked: null, paediatricOnly: true },
    { key: 'diagnosis', label: 'Diagnosis', locked: null, paediatricOnly: false },
    {
      key: 'medicines',
      label: 'Medicines',
      locked: 'A prescription must list its medicines.',
      paediatricOnly: false,
    },
    { key: 'advice', label: 'Advice', locked: null, paediatricOnly: false },
    { key: 'follow_up', label: 'Follow-up', locked: null, paediatricOnly: false },
    {
      key: 'prescriber',
      label: 'Prescriber',
      locked: 'A prescription is only valid with the prescriber’s name and registration.',
      paediatricOnly: false,
    },
  ],
  layout: [
    section('letterhead', '', 1, { ui: { show: true, order: 10 }, print: { align: 'center' } }),
    section('patient', 'Patient', 2, { ui: { order: 1 } }),
    section('allergies', 'Allergies', 3, { ui: { order: 2 } }),
    section('vitals', 'Vitals', 4, { ui: { order: 3 } }),
    section('growth', 'Growth', 5, { ui: { order: 4 }, print: { show: false } }),
    section('diagnosis', 'Diagnosis', 6, { ui: { order: 5 } }),
    section('medicines', 'Rx', 7, { ui: { order: 6 } }),
    section('advice', 'Advice', 8, { ui: { order: 7 }, print: { heightMm: 22 } }),
    section('follow_up', 'Follow-up', 9, { ui: { order: 8 } }),
    section('prescriber', '', 10, {
      ui: { order: 9 },
      print: { align: 'right', heightMm: 24 },
    }),
    section('pharmacy_note', 'Note for the pharmacy', 11, {
      type: 'static',
      text: 'Dispense against an original signed prescription only. Valid for 30 days from the date of issue.',
      ui: { order: 11, show: false },
      print: { align: 'center' },
    }),
  ],
  sampleData: {
    letterhead: (
      <div>
        <p className="text-[1.5em] font-semibold tracking-tight">Al-Noor Children’s Hospital</p>
        <p className="opacity-70">Paediatric Outpatients · 14 Canal Road, Lahore · 042 0000 0000</p>
      </div>
    ),
    patient: (
      <Fields
        items={[
          ['Name', 'Hamza Ali'],
          ['MRN', 'MR-00045678'],
          ['Age / Sex', '6 y · Male'],
          ['Weight', '19 kg'],
          ['Date', '10 Dec 2026'],
        ]}
      />
    ),
    allergies: (
      <p>
        <strong className="font-semibold">Penicillin</strong> <Muted>(rash)</Muted>
      </p>
    ),
    vitals: (
      <Fields
        items={[
          ['Temp', '38.4 °C'],
          ['Pulse', '112 /min'],
          ['Resp. rate', '24 /min'],
          ['SpO₂', '98 %'],
          ['BP', '98/62 mmHg'],
        ]}
      />
    ),
    growth: (
      <Fields
        items={[
          ['Weight-for-age', '19 kg · 50th centile'],
          ['Height-for-age', '116 cm · 50th centile'],
          ['BMI', '14.1 kg/m²'],
        ]}
      />
    ),
    diagnosis: <p>Acute tonsillopharyngitis</p>,
    medicines: (
      <Table
        head={['Medicine', 'Dose', 'Frequency', 'Duration']}
        rows={[
          [
            <>
              Azithromycin suspension <Muted>200 mg / 5 mL</Muted>
            </>,
            '190 mg (4.75 mL)',
            'Once daily',
            '3 days',
          ],
          [
            <>
              Paracetamol syrup <Muted>120 mg / 5 mL</Muted>
            </>,
            '288 mg (12 mL)',
            'Every 6 hours if fever',
            '3 days',
          ],
          [
            <>
              Sodium chloride 0.9% <Muted>nasal drops</Muted>
            </>,
            '2 drops each nostril',
            'Three times daily',
            '5 days',
          ],
        ]}
      />
    ),
    advice: (
      <ul className="list-disc ps-[1.2em]">
        <li>Plenty of fluids and a soft diet.</li>
        <li>
          Return at once if breathing is difficult, a rash appears or fever lasts over 3 days.
        </li>
      </ul>
    ),
    follow_up: <p>In 3 days, on 13 Dec 2026, or earlier if worse.</p>,
    prescriber: (
      <div>
        <p className="font-semibold">Dr Ayesha Khan</p>
        <p className="opacity-70">MBBS, FCPS (Paediatrics) · PMDC No. 45821-P</p>
      </div>
    ),
  },
};
