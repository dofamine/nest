import {
  AfterViewInit,
  Directive,
  ElementRef,
  HostListener,
  input,
  OnChanges,
  OnDestroy,
  output,
} from '@angular/core';

@Directive({ selector: '[appInfiniteScroll]' })
export class InfiniteScrollDirective
  implements AfterViewInit, OnChanges, OnDestroy
{
  // Scroll loading contract and scheduled layout check.
  readonly disabled = input(false, { alias: 'infiniteScrollDisabled' });
  readonly loadMore = output<void>();
  private frame: number | undefined;

  constructor(private readonly element: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    this.scheduleCheck();
  }

  ngOnChanges(): void {
    this.scheduleCheck();
  }

  ngOnDestroy(): void {
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
  }

  reset(): void {
    this.element.nativeElement.scrollTop = 0;
  }

  @HostListener('scroll')
  checkScroll(): void {
    if (this.disabled()) return;
    const { scrollHeight, scrollTop, clientHeight } =
      this.element.nativeElement;
    if (clientHeight > 0 && scrollHeight - scrollTop - clientHeight < 200) {
      this.loadMore.emit();
    }
  }

  @HostListener('window:resize')
  scheduleCheck(): void {
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.checkScroll());
  }
}
