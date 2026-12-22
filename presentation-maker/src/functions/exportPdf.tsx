import { jsPDF } from 'jspdf';
import { renderSlide } from './renderSlide.js';
import type { Presentation } from '../types.js';
import { SLIDE_WIDTH as width, SLIDE_HEIGHT as height } from '../constants.js';

export async function exportPdf(presentation: Presentation, signal: AbortSignal) {
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [width, height], compress: true });
    pdf.setProperties({ title: presentation.name });

    for (const [index, slide] of presentation.slides.entries()) {
        signal.throwIfAborted();
        const canvas = await renderSlide(slide, 2);
        signal.throwIfAborted();
        if (index > 0) pdf.addPage();
        pdf.addImage(canvas, 'PNG', 0, 0, width, height);
    }
    pdf.save(`${presentation.name}.pdf`);
}
