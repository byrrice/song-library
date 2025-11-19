import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Song } from '../../models/song.model';
import { SongService } from '../../services/song.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import {
  SongFormComponent,
  SongFormData,
  SongFormValue,
} from '../song-form/song-form.component';
import {
  DeleteSongDialogComponent,
  DeleteSongDialogData,
} from '../delete-song/delete-song-dialog.component';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';

type SortableColumn = 'title' | 'artist' | 'releaseDate' | 'price';

@Component({
  selector: 'app-song-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    MatTableModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatInputModule,
  ],
  templateUrl: './song-list.component.html',
  styleUrls: ['./song-list.component.css'],
})
export class SongListComponent {
  displayedColumns: string[] = ['title', 'artist', 'releaseDate', 'price', 'actions'];

  private allSongs: Song[] = [];

  filteredSongs: Song[] = [];

  startDate: Date | null = null;
  endDate: Date | null = null;

  sortKey: SortableColumn = 'title';
  sortDirection: 'asc' | 'desc' = 'asc';

  isBusy = false;

  @ViewChild('startDateInput', { read: ElementRef })
  startDateInput!: ElementRef<HTMLInputElement>;

  @ViewChild('endDateInput', { read: ElementRef })
  endDateInput!: ElementRef<HTMLInputElement>;

  constructor(
    private songService: SongService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.songService.getSongs().subscribe(songs => {
      this.allSongs = songs;
      this.adjustTable();
    });
  }

  // Date filter Changes
  onDateRangeChange(): void {
    this.adjustTable();
  }

  clearDateFilter(): void {
    this.startDate = null;
    this.endDate = null;
    this.adjustTable();
  }

  // Sorting methods
  changeSort(column: SortableColumn): void {
    if (this.sortKey === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = column;
      this.sortDirection = 'asc';
    }
    this.adjustTable();
  }

  isSorted(column: SortableColumn): boolean {
    return this.sortKey === column;
  }

  // Dialog Methods below
  startCreate(): void {
    const data: SongFormData = { mode: 'add', song: null };

    const dialogRef = this.dialog.open<
      SongFormComponent,
      SongFormData,
      SongFormValue | null
    >(SongFormComponent, {
      width: '420px',
      maxWidth: '95vw',
      maxHeight: '80vh',
      panelClass: 'song-dialog-panel',
      data,
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;

      this.isBusy = true;
      this.songService.addSong(result).subscribe({
        next: () => {
          this.isBusy = false;
          this.openSnackBar('Song saved successfully.', 'success');
        },
        error: err => {
          this.isBusy = false;
          this.openSnackBar(
            err instanceof Error ? err.message : 'Failed to save song.',
            'error'
          );
        },
      });
    });
  }

  startEdit(song: Song): void {
    const data: SongFormData = { mode: 'edit', song };

    const dialogRef = this.dialog.open<
      SongFormComponent,
      SongFormData,
      SongFormValue | null
    >(SongFormComponent, {
      width: '420px',
      maxWidth: '95vw',
      maxHeight: '80vh',
      panelClass: 'song-dialog-panel',
      data,
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;

      const updated: Song = {
        ...song,
        ...result,
      };

      this.isBusy = true;
      this.songService.updateSong(updated).subscribe({
        next: () => {
          this.isBusy = false;
          this.openSnackBar('Song updated successfully.', 'success');
        },
        error: err => {
          this.isBusy = false;
          this.openSnackBar(
            err instanceof Error ? err.message : 'Failed to update song.',
            'error'
          );
        },
      });
    });
  }

  deleteSong(song: Song): void {
    const data: DeleteSongDialogData = { title: song.title, artist: song.artist };

    const dialogRef = this.dialog.open<
      DeleteSongDialogComponent,
      DeleteSongDialogData,
      boolean
    >(DeleteSongDialogComponent, {
      width: '360px',
      maxWidth: '95vw',
      panelClass: 'song-dialog-panel',
      data,
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (!confirmed) return;

      this.isBusy = true;
      this.songService.deleteSong(song.id).subscribe({
        next: () => {
          this.isBusy = false;
          this.openSnackBar('Song deleted successfully.', 'success');
        },
        error: err => {
          this.isBusy = false;
          this.openSnackBar(
            err instanceof Error ? err.message : 'Failed to delete song.',
            'error'
          );
        },
      });
    });
  };

  // Private helper methods

  // Method to open snackbar to display success or failure of api
  private openSnackBar(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: type === 'success' ? ['snackbar-success'] : ['snackbar-error'],
      horizontalPosition: 'center',
      verticalPosition: 'top',
    });
  }

  // Adjust Table View
  private adjustTable(): void {
    let result = [...this.allSongs];

    result = this.applyDateRangeFilter(result);
    result.sort((a, b) => this.compareSongs(a, b));

    this.filteredSongs = result;
  }

  // Filter by Date Range Filter
  private applyDateRangeFilter(songs: Song[]): Song[] {
    if (!this.startDate && !this.endDate) {
      return songs;
    }

    const startTime =
      this.startDate != null
        ? new Date(this.startDate).setHours(0, 0, 0, 0)
        : null;
    const endTime =
      this.endDate != null
        ? new Date(this.endDate).setHours(23, 59, 59, 999)
        : null;

    return songs.filter(song => {
      const songTime = new Date(song.releaseDate).getTime();
      const startOk = startTime !== null ? songTime >= startTime : true;
      const endOk = endTime !== null ? songTime <= endTime : true;
      return startOk && endOk;
    });
  }


  // Sorting based on column header
  private getSortValue(song: Song): string | number | Date {
    switch (this.sortKey) {
      case 'title':
        return song.title.toLowerCase();
      case 'artist':
        return song.artist.toLowerCase();
      case 'releaseDate':
        return new Date(song.releaseDate);
      case 'price':
        return song.price;
      default:
        return song.title.toLowerCase();
    }
  }

  private compareValues(a: string | number | Date, b: string | number | Date): number {
    if (a instanceof Date && b instanceof Date) {
      return a.getTime() - b.getTime();
    }

    if (typeof a === 'number' && typeof b === 'number') {
      return a - b;
    }

    return String(a).localeCompare(String(b));
  }

  private compareSongs(a: Song, b: Song): number {
    const aVal = this.getSortValue(a);
    const bVal = this.getSortValue(b);

    const result = this.compareValues(aVal, bVal);
    return this.sortDirection === 'asc' ? result : -result;
  }
}
