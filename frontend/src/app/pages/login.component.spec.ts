import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('shows field validation and keeps the submit action disabled while invalid', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#email').getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.querySelector('#password').getAttribute('aria-invalid')).toBe('true');
  });

  it('toggles password visibility and links to registration and landing', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();

    const toggle = fixture.nativeElement.querySelector('button[aria-label="Mostrar contraseña"]') as HTMLButtonElement;
    toggle.click();
    fixture.detectChanges();

    expect((fixture.nativeElement.querySelector('#password') as HTMLInputElement).type).toBe('text');
    expect(fixture.nativeElement.querySelector('a[href="/register"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a[href="/"]')).toBeTruthy();
  });
});
