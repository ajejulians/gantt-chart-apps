import html2canvas from 'html2canvas';

export async function exportToPng(element: HTMLDivElement): Promise<void> {
  const canvas = await html2canvas(element, {
    useCORS: true,
    scale: 2, // 2x for higher resolution
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight,
    width: element.scrollWidth,
    height: element.scrollHeight,
    scrollX: 0,
    scrollY: 0,
  });
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gantt-export.png';
  a.click();
}
