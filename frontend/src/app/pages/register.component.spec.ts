import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('displays validation when passwords do not match', () => {
    const fixture = TestBed.createComponent(RegisterComponent);
    fixture.detectChanges();

    fixture.componentInstance.form.patchValue({
      name: 'FitBook User',
      email: 'user@example.com',
      password: 'StrongPass123',
      confirmPassword: 'DifferentPass123',
    });
    fixture.componentInstance.form.controls.confirmPassword.markAsTouched();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Las contraseñas no coinciden.');
    expect(fixture.nativeElement.querySelector('#confirm').getAttribute('aria-invalid')).toBe('true');
  });

  it('toggles password fields independently and links to login and landing', () => {
    const fixture = TestBed.createComponent(RegisterComponent);
    fixture.detectChanges();

    const toggles = fixture.nativeElement.querySelectorAll('.auth-password-toggle') as NodeListOf<HTMLButtonElement>;
    toggles[0].click();
    fixture.detectChanges();

    expect((fixture.nativeElement.querySelector('#password') as HTMLInputElement).type).toBe('text');
    expect((fixture.nativeElement.querySelector('#confirm') as HTMLInputElement).type).toBe('password');
    expect(fixture.nativeElement.querySelector('a[href="/login"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a[href="/"]')).toBeTruthy();
  });
});
