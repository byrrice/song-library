import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  SongFormComponent,
  SongFormData,
  SongFormValue,
} from './song-form.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Song } from '../../models/song.model';

describe('SongFormComponent', () => {
  let fixture: ComponentFixture<SongFormComponent>;
  let component: SongFormComponent;
  let dialogRefSpy: jasmine.SpyObj<
    MatDialogRef<SongFormComponent, SongFormValue | null>
  >;

  const existingSong: Song = {
    id: 1,
    title: 'Song',
    artist: 'Artist',
    releaseDate: new Date('01-01-2020').toISOString(),
    price: 1,
  };

  async function setup(data: SongFormData) {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [SongFormComponent, NoopAnimationsModule],
      providers: [
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SongFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  // Add Song
  describe('when adding a new song', () => {
    beforeEach(async () => {
      await setup({ mode: 'add', song: null });
    });

    it('renders the add new song header', () => {
      const heading = fixture.nativeElement.querySelector('h2')?.textContent;
      expect(heading).toContain('Add New Song');
    });

    it('starts with an invalid empty form', () => {
      const value = component.form.value;
      expect(value.title).toBe('');
      expect(value.artist).toBe('');
      expect(value.releaseDate).toBeNull();
      expect(value.price).toBe(0);
      expect(component.form.valid).toBeFalse();
    });

    it('does not close the dialog if the form is invalid and save is clicked', () => {
      component.onSubmit();
      expect(dialogRefSpy.close).not.toHaveBeenCalled();
    });

    it('closes the dialog if the form is valid and save is clicked', () => {
      component.form.patchValue({
        title: 'Song',
        artist: 'Artist',
        releaseDate: new Date('01-01-2020'),
        price: 1,
      });

      expect(component.form.valid).toBeTrue();

      component.onSubmit();

      expect(dialogRefSpy.close).toHaveBeenCalledTimes(1);
      const result = dialogRefSpy.close.calls.mostRecent().args[0] as SongFormValue;

      expect(result).toEqual({
        title: 'Song',
        artist: 'Artist',
        releaseDate: '2020-01-01',
        price: 1,
      });
    });

    it('returns null when cancel button is clicked', () => {
      component.onCancel();
      expect(dialogRefSpy.close).toHaveBeenCalledWith(null);
    });
  });

  // Edit Song
  describe('when editing a song', () => {
    beforeEach(async () => {
      await setup({ mode: 'edit', song: existingSong });
    });

    it('renders the edit song header', () => {
      const heading = fixture.nativeElement.querySelector('h2')?.textContent;
      expect(heading).toContain('Edit Song');
    });

    it('fills the form with the existing song data', () => {
      const value = component.form.value;

      expect(value.title).toBe(existingSong.title);
      expect(value.artist).toBe(existingSong.artist);
      expect(value.price).toBe(existingSong.price);
      const asDate = value.releaseDate as Date;
      expect(asDate.toISOString().slice(0, 10)).toBe(
        existingSong.releaseDate.slice(0, 10),
      );
    });

    it('emits the updated values when save is clicked', () => {
      component.form.patchValue({
        title: 'New Title',
      });

      component.onSubmit();

      expect(dialogRefSpy.close).toHaveBeenCalledTimes(1);
      const result = dialogRefSpy.close.calls.mostRecent().args[0] as SongFormValue;

      expect(result.title).toBe('New Title');
      expect(result.artist).toBe(existingSong.artist);
    });
  });
});
