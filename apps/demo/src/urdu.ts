import type { DesignerLabels } from '@usmansaleem10/react-layout-designer';

/** Partial Urdu translation used by the RTL demo. Anything missing falls back to English. */
export const urduLabels: Partial<DesignerLabels> = {
  toolbar: 'ترتیب کے اوزار',
  targetGroup: 'ترتیب برائے',
  targetPrint: 'کاغذ پر',
  targetUi: 'اسکرین پر',
  undo: 'واپس کریں',
  redo: 'دوبارہ کریں',
  reset: 'ری سیٹ',
  resetHint: 'غیر محفوظ تبدیلیاں ختم کریں',
  unsaved: 'غیر محفوظ تبدیلیاں',
  noChanges: 'کوئی تبدیلی نہیں',
  sections: 'حصے',
  hiddenCount: (count) => `${count} چھپے ہوئے`,
  preview: 'پیش منظر',
  previewPrintCaption: 'A4، 15 ملی میٹر حاشیہ',
  previewUiCaption: 'جیسا ایپ میں نظر آتا ہے',
  shortcutHint: 'ترتیب بدلنے کے لیے ہینڈل کو گھسیٹیں یا Alt کے ساتھ تیر کے بٹن دبائیں۔',
  dragHandle: (heading) => `${heading} کی ترتیب بدلنے کے لیے گھسیٹیں`,
  show: (heading) => `${heading} دکھائیں`,
  locked: 'ہمیشہ دکھایا جاتا ہے',
  hiddenMeta: 'چھپا ہوا',
  staticMeta: 'مقررہ متن',
  paediatricMeta: 'صرف بچوں کے لیے',
  mm: 'ملی میٹر',
};
