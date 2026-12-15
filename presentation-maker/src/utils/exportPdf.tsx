import { jsPDF } from 'jspdf';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import SlideObject from '../components/SlideObject/SlideObject.js';
import type { Presentation } from '../types.js';
import { getBackgroundStyle } from './background.js';

const width = 800;
const height = 450;
const scale = 2;
// html2canvas 1.4 сдвигает foreignObject на scale и применяет x/y при переносе и отрисовке.
const offset = scale / (scale + 1);

export async function exportPdf(presentation: Presentation, signal: AbortSignal) {
  const { default: html2canvas } = await import('html2canvas');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [width, height], compress: true });
  pdf.setProperties({ title: presentation.name });

  // Отдельная область без выделения, маркеров и панелей редактора.
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;inset:0 auto auto 0;z-index:-1;pointer-events:none';
  container.setAttribute('aria-hidden', 'true');
  document.body.append(container);
  const root = createRoot(container);
  try {
    for (const [index, slide] of presentation.slides.entries()) {
      signal.throwIfAborted();
      flushSync(() => root.render(
        <div style={{ position: 'relative', width, height, overflow: 'hidden', ...getBackgroundStyle(slide.background) }}>
          {slide.objects.map(object => <SlideObject key={object.id} object={object} readOnly />)}
        </div>
      ));

      const page = container.firstElementChild as HTMLElement;
      await Promise.all(Array.from(page.querySelectorAll('img'), image => image.decode()));
      await document.fonts.ready;
      const canvas = await html2canvas(page, {
        scale,
        foreignObjectRendering: true,
        x: offset,
        y: offset,
        logging: false,
        backgroundColor: '#ffffff',
        ignoreElements: element => element.id === 'root',
      });
      signal.throwIfAborted();
      if (index > 0) pdf.addPage();
      pdf.addImage(canvas, 'PNG', 0, 0, width, height);
    }
    pdf.save(`${presentation.name}.pdf`);
  } finally {
    root.unmount();
    container.remove();
  }
}
