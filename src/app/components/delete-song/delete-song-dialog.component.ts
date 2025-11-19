import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogModule,
  MAT_DIALOG_DATA,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface DeleteSongDialogData {
  title: string;
  artist: string;
}

@Component({
  selector: 'app-delete-song-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  templateUrl: './delete-song-dialog.component.html',
  styleUrls: ['./delete-song-dialog.component.css'],
})
export class DeleteSongDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<DeleteSongDialogComponent, boolean>,
    @Inject(MAT_DIALOG_DATA) public data: DeleteSongDialogData
  ) { }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }
}
