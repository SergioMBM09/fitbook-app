import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="bookingForm" (ngSubmit)="onSubmit()">
      <label for="activity">Selecciona una clase:</label>
      <select id="activity" formControlName="activityId">
        <option value="1">Yoga - 08:00 AM</option>
        <option value="2">Crossfit - 10:00 AM</option>
      </select>
      
      <button type="submit" [disabled]="bookingForm.invalid">Confirmar Reserva</button>
    </form>
  `
})
export class BookingFormComponent {
  bookingForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.bookingForm = this.fb.group({
      activityId: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.bookingForm.valid) {
      const activityId = this.bookingForm.value.activityId;
      // Aquí llamas a tu BookingService de Angular
      console.log('Reservando actividad:', activityId);
    }
  }
}