import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    window.history.replaceState(null, '', '#home');
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  afterEach(() => {
    window.history.replaceState(null, '', '#home');
    vi.restoreAllMocks();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the editorial title on the home view', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Ideas para');
    expect(compiled.querySelectorAll('.archive-nav a')).toHaveLength(8);
    expect(compiled.querySelector('.archive-nav [aria-current="page"]')?.getAttribute('href')).toBe('#home');
  });

  it('should navigate between views and reflect the active tab in the URL', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const pages = fixture.componentInstance.pages;
    for (const page of pages) {
      compiled.querySelector<HTMLAnchorElement>('.archive-nav a[href="#' + page.id + '"]')?.click();
      fixture.detectChanges();
      expect(window.location.hash).toBe('#' + page.id);
      expect(compiled.querySelector('.archive-nav [aria-current="page"]')?.getAttribute('href')).toBe('#' + page.id);
      expect(compiled.querySelectorAll('main > section')).toHaveLength(1);
      expect(compiled.querySelector('main > section')?.id).toBe(page.id);
    }
  });

  it('should support direct links and hash changes from browser history', () => {
    window.history.replaceState(null, '', '#work');
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('main > section')?.id).toBe('work');

    window.history.replaceState(null, '', '#movies');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    fixture.detectChanges();
    expect(compiled.querySelector('main > section')?.id).toBe('movies');

    window.history.replaceState(null, '', '#unknown');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    fixture.detectChanges();
    expect(compiled.querySelector('main > section')?.id).toBe('home');
  });

  it('should preserve the work filter when switching views', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLAnchorElement>('.archive-nav a[href="#work"]')?.click();
    fixture.detectChanges();
    const buttons = Array.from(compiled.querySelectorAll<HTMLButtonElement>('.work-filters button'));
    buttons.find(button => button.textContent?.trim() === 'Autopartes')?.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.work-project')).toHaveLength(1);
    compiled.querySelector<HTMLAnchorElement>('.archive-nav a[href="#home"]')?.click();
    fixture.detectChanges();
    compiled.querySelector<HTMLAnchorElement>('.archive-nav a[href="#work"]')?.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.work-project')).toHaveLength(1);
    expect(compiled.querySelector('.work-project h3')?.textContent).toContain('Autopartes');
  });
});
