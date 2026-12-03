import {
  afterNextRender,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  Injector,
  input,
  output,
  signal,
} from '@angular/core';

interface IVirtualScrollRange {
  start: number;
  end: number;
  top: number;
  bottom: number;
}

const estimatedRowHeight = 96;
const overscan = 400;
const endThreshold = 160;

@Directive({
  selector: '[appVirtualScroll]',
  exportAs: 'virtualScroll',
})
export class VirtualScrollDirective {
  readonly items = input.required<readonly unknown[]>({ alias: 'appVirtualScroll' });
  readonly endReached = output<void>();

  // Rendered window and space occupied by rows outside it.
  private readonly renderedRange = signal<IVirtualScrollRange>(
    { start: 0, end: 12, top: 0, bottom: 0 },
    {
      equal: (a, b) =>
        a.start === b.start && a.end === b.end && a.top === b.top && a.bottom === b.bottom,
    },
  );
  readonly range = this.renderedRange.asReadonly();

  // Measurements for the current layout width and their cumulative offsets.
  private readonly heights = new Map<unknown, number>();
  private measuredWidth = 0;
  private measuredItems: readonly unknown[] = [];
  private endEmittedFor?: readonly unknown[];
  private offsets = [0];

  constructor(
    private readonly element: ElementRef<HTMLElement>,
    private readonly destroyRef: DestroyRef,
    private readonly injector: Injector,
  ) {
    afterNextRender(() => this.observeViewport());
  }

  private observeViewport(): void {
    const host = this.element.nativeElement;
    const list = host.querySelector<HTMLElement>(':scope > [data-virtual-list]');
    if (!list) return;

    let frame: number | null = null;
    const schedule = (): void => {
      frame ??= requestAnimationFrame(() => {
        frame = null;
        this.updateViewport(host, list);
      });
    };
    const stopMeasuring = this.observeMeasurements(host, list, schedule);
    host.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    this.observeItems(schedule);

    this.destroyRef.onDestroy(() => {
      if (frame !== null) cancelAnimationFrame(frame);
      stopMeasuring();
      host.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    });
  }

  private observeMeasurements(host: HTMLElement, list: HTMLElement, schedule: () => void): () => void {
    if (typeof ResizeObserver === 'undefined') {
      this.renderedRange.set({ start: 0, end: Infinity, top: 0, bottom: 0 });
      return () => {};
    }

    const resize = new ResizeObserver(schedule);
    const rows = new Set<HTMLElement>();
    const children = new MutationObserver(() => this.updateObservedRows(list, resize, rows));
    children.observe(list, { childList: true });
    resize.observe(host);
    resize.observe(list);
    this.updateObservedRows(list, resize, rows);
    return () => {
      children.disconnect();
      resize.disconnect();
    };
  }

  private observeItems(schedule: () => void): void {
    effect(() => {
      this.items();
      schedule();
    }, { injector: this.injector });
  }

  private updateObservedRows(
    host: HTMLElement,
    resize: ResizeObserver,
    observed: Set<HTMLElement>,
  ): void {
    for (const row of observed) {
      if (row.parentElement === host) continue;
      resize.unobserve(row);
      observed.delete(row);
    }
    for (const row of this.getRenderedRows(host)) {
      if (observed.has(row)) continue;
      resize.observe(row);
      observed.add(row);
    }
  }

  private getRenderedRows(host: HTMLElement): HTMLElement[] {
    return Array.from(host.querySelectorAll(':scope > [data-virtual-index]'));
  }

  private updateViewport(host: HTMLElement, list: HTMLElement): void {
    if (!host.clientWidth) return;

    if (typeof ResizeObserver !== 'undefined') this.updateRange(host, list);

    const remaining = host.scrollHeight - host.scrollTop - host.clientHeight;
    if (remaining > endThreshold) {
      this.endEmittedFor = undefined;
      return;
    }
    const items = this.items();
    if (this.endEmittedFor === items) return;

    this.endEmittedFor = items;
    this.endReached.emit();
  }

  private updateRange(host: HTMLElement, list: HTMLElement): void {
    const items = this.items();
    this.updateOffsets(list, items);
    const visibleTop = host.getBoundingClientRect().top + host.clientTop - list.getBoundingClientRect().top;
    const start = this.getRowIndex(visibleTop - overscan);
    const end = Math.min(items.length, this.getRowIndex(visibleTop + host.clientHeight + overscan) + 1);

    this.renderedRange.set({
      start,
      end,
      top: this.offsets[start],
      bottom: this.offsets[items.length] - this.offsets[end],
    });
  }

  private updateOffsets(list: HTMLElement, items: readonly unknown[]): void {
    const widthChanged = this.measuredWidth !== list.clientWidth;
    const listReplaced = items.length < this.measuredItems.length || items[0] !== this.measuredItems[0];
    if (widthChanged || listReplaced) this.heights.clear();
    this.measuredWidth = list.clientWidth;

    const measurementsChanged = this.measureRows(list, items);
    if (!widthChanged && !listReplaced && !measurementsChanged && items === this.measuredItems) return;

    const offsets = [0];
    for (const item of items) {
      offsets.push(offsets[offsets.length - 1] + (this.heights.get(item) ?? estimatedRowHeight));
    }
    this.measuredItems = items;
    this.offsets = offsets;
  }

  private measureRows(list: HTMLElement, items: readonly unknown[]): boolean {
    let changed = false;
    for (const row of this.getRenderedRows(list)) {
      const index = Number(row.dataset['virtualIndex']);
      const height = row.getBoundingClientRect().height;
      if (!Number.isInteger(index) || index < 0 || index >= items.length) continue;
      if (height <= 0 || this.heights.get(items[index]) === height) continue;

      this.heights.set(items[index], height);
      changed = true;
    }
    return changed;
  }

  private getRowIndex(offset: number): number {
    let start = 0;
    let end = this.offsets.length - 1;
    while (start < end) {
      const middle = Math.floor((start + end) / 2);
      if (this.offsets[middle + 1] <= offset) start = middle + 1;
      else end = middle;
    }
    return start;
  }
}
