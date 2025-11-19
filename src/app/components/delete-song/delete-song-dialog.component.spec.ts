
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeleteSongDialogComponent, DeleteSongDialogData } from './delete-song-dialog.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

describe('DeleteSongDialogComponent', () => {
  let component: DeleteSongDialogComponent;
  let fixture: ComponentFixture<DeleteSongDialogComponent>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<DeleteSongDialogComponent, boolean>>;

  const mockData: DeleteSongDialogData = {
    title: 'Test Song Title',
    artist: 'Test Artist'
  };

  beforeEach(async () => {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [DeleteSongDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: mockData },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DeleteSongDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the song title and artist in the dialog', () => {
    const contentEl: HTMLElement = fixture.nativeElement;
    const message = contentEl.querySelector('mat-dialog-content p')?.textContent;
    expect(message).toContain(mockData.title);
    expect(message).toContain(mockData.artist);
  });
});
