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

  it('should render the professional title and six primary tabs', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Comunicación visual');
    expect(compiled.querySelectorAll('.archive-nav a')).toHaveLength(6);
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

  it('should show CIMEPRO first and filter to its eight original photos', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLAnchorElement>('.archive-nav a[href="#work"]')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.work-project h3')?.textContent).toContain('CIMEPRO');
    const buttons = Array.from(compiled.querySelectorAll<HTMLButtonElement>('.work-filters button'));
    buttons.find(button => button.textContent?.trim() === 'CIMEPRO')?.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.work-project')).toHaveLength(1);
    expect(compiled.querySelector('.work-facts')?.textContent).toContain('CIMEPRO');
    const photos = Array.from(compiled.querySelectorAll<HTMLImageElement>('.work-gallery img'));
    expect(photos).toHaveLength(8);
    expect(photos.every(photo => photo.getAttribute('src')?.startsWith('/media/work/cimepro/') && photo.alt.length > 0)).toBe(true);
    expect(new Set(photos.map(photo => photo.getAttribute('src'))).size).toBe(8);
  });

  it('should show CONTEPLAT as a separate client and avoid mixing its photos with CIMEPRO', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLAnchorElement>('.archive-nav a[href="#work"]')?.click();
    fixture.detectChanges();
    const buttons = Array.from(compiled.querySelectorAll<HTMLButtonElement>('.work-filters button'));
    buttons.find(button => button.textContent?.trim() === 'CONTEPLAT')?.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.work-project')).toHaveLength(1);
    expect(compiled.querySelector('.work-project h3')?.textContent).toContain('CONTEPLAT');
    expect(compiled.querySelector('.work-facts')?.textContent).toContain('2025–2026');
    const photos = Array.from(compiled.querySelectorAll<HTMLImageElement>('.work-gallery img'));
    expect(photos).toHaveLength(8);
    expect(photos.every(photo => photo.alt.length > 0 && (photo.getAttribute('src') === '/media/work/solar-01.webp' || photo.getAttribute('src')?.startsWith('/media/work/conteplat/')))).toBe(true);
    expect(new Set(photos.map(photo => photo.getAttribute('src'))).size).toBe(8);
    expect(buttons.some(button => button.textContent?.trim() === 'Energía solar')).toBe(false);
  });

  it('should provide a direct path from home to paid work inquiries', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.front-card')).toHaveLength(2);
    compiled.querySelector<HTMLAnchorElement>('.front-actions a[href="#contact"]')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('main > section')?.id).toBe('contact');
    expect(compiled.querySelector('.contact-address')?.getAttribute('href')).toContain('mailto:fsistro@gmail.com');
    expect(compiled.querySelector('main form')).toBeNull();
  });

  it('should list the real services and clearly distinguish academic projects', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLAnchorElement>('.archive-nav a[href="#services"]')?.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.service-card')).toHaveLength(3);
    compiled.querySelector<HTMLAnchorElement>('.archive-nav a[href="#projects"]')?.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.project-card')).toHaveLength(3);
    expect(compiled.querySelector('.project-card:last-child')?.textContent).toContain('PROYECTO ACADÉMICO GRUPAL');
    expect(compiled.querySelector('.project-card:last-child')?.textContent).toContain('KOTTO');
  });

  it('should keep the personal archive secondary and avoid broken external posters', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.archive-nav a[href="#movies"]')).toBeNull();
    compiled.querySelector<HTMLAnchorElement>('.archive-nav a[href="#profile"]')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.personal-links a[href="#journal"]')).toBeTruthy();
    expect(compiled.querySelector('.personal-links a[href*="letterboxd.com"]')).toBeTruthy();
    window.history.replaceState(null, '', '#movies');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    fixture.detectChanges();
    expect(compiled.querySelector('main #movies img')).toBeNull();
    expect(compiled.querySelector('main #movies a[href*="letterboxd.com"]')).toBeTruthy();
  });

  it('should hide a failed image instead of showing a broken-image icon', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const image = compiled.querySelector<HTMLImageElement>('.front-media img')!;
    image.dispatchEvent(new Event('error'));
    expect(image.hidden).toBe(true);
  });
});
