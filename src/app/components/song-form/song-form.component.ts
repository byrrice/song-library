import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { Song } from '../../models/song.model';

export interface SongFormValue {
  title: string;
  artist: string;
  releaseDate: string;
  price: number;
}

export interface SongFormData {
  mode: 'add' | 'edit';
  song: Song | null;
}

@Component({
  selector: 'app-song-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatDialogModule,
  ],
  templateUrl: './song-form.component.html',
  styleUrls: ['./song-form.component.css'],
})
export class SongFormComponent {
  form: FormGroup;
  mode: 'add' | 'edit';

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<SongFormComponent, SongFormValue | null>,
    @Inject(MAT_DIALOG_DATA) public data: SongFormData
  ) {
    this.mode = data.mode;

    const song = data.song;
    this.form = this.fb.group({
      title: [song?.title ?? '', Validators.required],
      artist: [song?.artist ?? '', Validators.required],
      releaseDate: [song ? new Date(song.releaseDate) : null, Validators.required],
      price: [song?.price ?? 0, [Validators.required, Validators.min(0)]],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData = this.form.value;
    const releaseDate: Date = formData.releaseDate;

    const result: SongFormValue = {
      title: formData.title,
      artist: formData.artist,
      releaseDate: releaseDate.toISOString().slice(0, 10),
      price: Number(formData.price),
    };

    this.dialogRef.close(result);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }

  get title() { return this.form.get('title'); }
  get artist() { return this.form.get('artist'); }
  get releaseDate() { return this.form.get('releaseDate'); }
  get price() { return this.form.get('price'); }
}
