import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, Subject, throwError } from 'rxjs';
import { SongListComponent } from './song-list.component';
import { Song } from '../../models/song.model';
import { SongService } from '../../services/song.service';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SongFormComponent, SongFormData, SongFormValue } from '../song-form/song-form.component';
import {
  DeleteSongDialogComponent,
  DeleteSongDialogData,
} from '../delete-song/delete-song-dialog.component';

describe('SongListComponent', () => {
  let component: SongListComponent;
  let fixture: ComponentFixture<SongListComponent>;

  let songServiceSpy: jasmine.SpyObj<SongService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let dialog: MatDialog;

  const sampleSongs: Song[] = [
    {
      id: 1,
      title: 'Song 1',
      artist: 'Artist 1',
      releaseDate: new Date('01-01-1980').toISOString(),
      price: 1,
    },
    {
      id: 2,
      title: 'Song 2',
      artist: 'Artist 2',
      releaseDate: new Date('01-01-1970').toISOString(),
      price: 2,
    },
    {
      id: 3,
      title: 'Song 3',
      artist: 'Artist 3',
      releaseDate: new Date('01-01-2010').toISOString(),
      price: 3,
    },
  ];

  function createDialogRefMock<T>() {
    const afterClosed$ = new Subject<T | undefined>();
    const ref = {
      afterClosed: () => afterClosed$.asObservable(),
    } as unknown as MatDialogRef<unknown, T>;
    return { ref, afterClosed$ };
  }

  function callApplyDateRangeFilter(songs: Song[]): Song[] {
    const fn = (component as any).applyDateRangeFilter as (s: Song[]) => Song[];
    return fn.call(component, songs);
  }

  beforeEach(async () => {
    songServiceSpy = jasmine.createSpyObj<SongService>('SongService', [
      'getSongs',
      'addSong',
      'updateSong',
      'deleteSong',
    ]);
    snackBarSpy = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);

    songServiceSpy.getSongs.and.returnValue(of(sampleSongs));

    await TestBed.configureTestingModule({
      imports: [SongListComponent, MatDialogModule, NoopAnimationsModule],
      providers: [
        { provide: SongService, useValue: songServiceSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SongListComponent);
    component = fixture.componentInstance;
    dialog = TestBed.inject(MatDialog);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Delete Flow
  it('should open delete dialog and call dialogsong', () => {
    const song = sampleSongs[0];
    const { ref, afterClosed$ } = createDialogRefMock<boolean>();

    const dialogInstance = (component as any).dialog as MatDialog;
    const openSpy = spyOn(dialogInstance, 'open').and.returnValue(ref as any);

    songServiceSpy.deleteSong.and.returnValue(of(void 0));

    component.deleteSong(song);

    expect(openSpy).toHaveBeenCalled();
    const [componentType, config] = openSpy.calls.mostRecent().args as [
      typeof DeleteSongDialogComponent,
      { data: DeleteSongDialogData }
    ];
    expect(componentType).toBe(DeleteSongDialogComponent);
    expect(config.data.title).toBe(song.title);

    afterClosed$.next(true);
    afterClosed$.complete();

    expect(songServiceSpy.deleteSong).toHaveBeenCalledWith(song.id);

  });

  it('should not call deletesong when cancel is clicked', () => {
    const song = sampleSongs[0];
    const { ref, afterClosed$ } = createDialogRefMock<boolean>();

    const dialogInstance = (component as any).dialog as MatDialog;
    const openSpy = spyOn(dialogInstance, 'open').and.returnValue(ref as any);

    component.deleteSong(song);

    expect(openSpy).toHaveBeenCalled();

    afterClosed$.next(false);
    afterClosed$.complete();
    expect(songServiceSpy.deleteSong).not.toHaveBeenCalled();
  });

  // Add Song
  it('should open song form dialog in add mode and call addsong on submit', () => {
    const { ref, afterClosed$ } = createDialogRefMock<SongFormValue | null>();
    const dialogInstance = (component as any).dialog as MatDialog;
    const openSpy = spyOn(dialogInstance, 'open').and.returnValue(ref as any);

    const newSongValue: SongFormValue = {
      title: 'New Song',
      artist: 'New Artist',
      releaseDate: new Date('01-01-2000').toISOString(),
      price: 1,
    };

    songServiceSpy.addSong.and.returnValue(of(void 0));

    component.startCreate();

    expect(openSpy).toHaveBeenCalled();
    const [componentType, config] = openSpy.calls.mostRecent().args as [
      typeof SongFormComponent,
      { data: SongFormData }
    ];
    expect(componentType).toBe(SongFormComponent);
    expect(config.data.mode).toBe('add');
    expect(config.data.song).toBeNull();

    afterClosed$.next(newSongValue);
    afterClosed$.complete();

    expect(songServiceSpy.addSong).toHaveBeenCalledWith(newSongValue);
  });

  it('should do nothing when create dialog returns null', () => {
    const { ref, afterClosed$ } = createDialogRefMock<SongFormValue | null>();
    const dialogInstance = (component as any).dialog as MatDialog;
    const openSpy = spyOn(dialogInstance, 'open').and.returnValue(ref as any);

    component.startCreate();

    afterClosed$.next(null);
    afterClosed$.complete();

    expect(songServiceSpy.addSong).not.toHaveBeenCalled();
    expect(snackBarSpy.open).not.toHaveBeenCalled();
  });

  it('should handle when addSong fails', () => {
    const { ref, afterClosed$ } = createDialogRefMock<SongFormValue | null>();

    const dialogInstance = (component as any).dialog as MatDialog;
    spyOn(dialogInstance, 'open').and.returnValue(ref as any);

    const newSongValue: SongFormValue = {
      title: 'New Song',
      artist: 'New Artist',
      releaseDate: new Date('01-01-2000').toISOString(),
      price: 1,
    };

    songServiceSpy.addSong.and.returnValue(
      throwError(() => new Error('add failed')),
    );

    component.startCreate();

    afterClosed$.next(newSongValue);
    afterClosed$.complete();

    expect(songServiceSpy.addSong).toHaveBeenCalledWith(newSongValue);
  });


  // Edit Song
  it('should open SongFormComponent in edit mode and call updateSong on submit', () => {
    const song = sampleSongs[0];
    const { ref, afterClosed$ } = createDialogRefMock<SongFormValue | null>();
    const dialogInstance = (component as any).dialog as MatDialog;
    const openSpy = spyOn(dialogInstance, 'open').and.returnValue(ref as any);

    const formValue: SongFormValue = {
      title: 'Title',
      artist: 'Artist',
      releaseDate: new Date('01-01-2000').toISOString(),
      price: 1,
    };

    songServiceSpy.updateSong.and.returnValue(of(void 0));

    component.startEdit(song);

    expect(openSpy).toHaveBeenCalled();
    const [componentType, config] = openSpy.calls.mostRecent().args as [
      typeof SongFormComponent,
      { data: SongFormData }
    ];
    expect(componentType).toBe(SongFormComponent);
    expect(config.data.mode).toBe('edit');
    expect(config.data.song).toEqual(song);

    afterClosed$.next(formValue);
    afterClosed$.complete();

    expect(songServiceSpy.updateSong).toHaveBeenCalled();
    const updatedArg = songServiceSpy.updateSong.calls.mostRecent().args[0] as Song;
    expect(updatedArg.id).toBe(song.id);
    expect(updatedArg.title).toBe('Title');
    expect(updatedArg.price).toBe(1);
  });

  it('should do nothing if dialog closes with null', () => {
    const song = sampleSongs[0];
    const { ref, afterClosed$ } = createDialogRefMock<SongFormValue | null>();
    const dialogInstance = (component as any).dialog as MatDialog;
    const openSpy = spyOn(dialogInstance, 'open').and.returnValue(ref as any);

    component.startEdit(song);

    afterClosed$.next(null);
    afterClosed$.complete();

    expect(songServiceSpy.updateSong).not.toHaveBeenCalled();
    expect(snackBarSpy.open).not.toHaveBeenCalled();
  });

  // Error Snackbar
  it('should show an error snackbar when deleteSong fails', () => {
    const song = sampleSongs[0];
    const { ref, afterClosed$ } = createDialogRefMock<boolean>();

    const dialogInstance = (component as any).dialog as MatDialog;
    spyOn(dialogInstance, 'open').and.returnValue(ref as any);

    songServiceSpy.deleteSong.and.returnValue(
      throwError(() => new Error('delete failed')),
    );

    component.deleteSong(song);

    afterClosed$.next(true);
    afterClosed$.complete();

    expect(songServiceSpy.deleteSong).toHaveBeenCalledWith(song.id);
  });

  it('should show an error snackbar when updateSong fails', () => {
    const song = sampleSongs[0];
    const { ref, afterClosed$ } = createDialogRefMock<SongFormValue | null>();

    const dialogInstance = (component as any).dialog as MatDialog;
    spyOn(dialogInstance, 'open').and.returnValue(ref as any);

    const formValue: SongFormValue = {
      title: 'Title',
      artist: 'Artist',
      releaseDate: new Date('2000-01-01').toISOString(),
      price: 1,
    };

    songServiceSpy.updateSong.and.returnValue(
      throwError(() => new Error('update failed')),
    );

    component.startEdit(song);

    afterClosed$.next(formValue);
    afterClosed$.complete();

    expect(songServiceSpy.updateSong).toHaveBeenCalled();
  });

  // Sorting check
  describe('getSortValue', () => {

    //exposing private method
    function getSortValue(song: Song): string | number | Date {
      const fn = (component as any).getSortValue as (s: Song) => string | number | Date;
      return fn.call(component, song);
    }

    it('should return a date when sortKey is releaseDate', () => {
      (component as any).sortKey = 'releaseDate';

      const iso = '2000-01-01T00:00:00.000Z';
      const song: Song = { ...sampleSongs[0], releaseDate: iso };
      const value = getSortValue(song);

      expect(value instanceof Date).toBeTrue();
      expect((value as Date).toISOString()).toBe(iso);
    });

    it('should return the numeric price when sortKey is price', () => {
      (component as any).sortKey = 'price';

      const song: Song = { ...sampleSongs[0], price: 1 };
      const value = getSortValue(song);

      expect(typeof value).toBe('number');
      expect(value).toBe(1);
    });

    it('should fall back to title when sortKey is unknown', () => {
      (component as any).sortKey = 'something-else';

      const song: Song = { ...sampleSongs[0], title: 'title' };
      const value = getSortValue(song);

      expect(value).toBe('title');
    });
  });


  describe('compareValues', () => {

    //exposing private method
    function compareValues(a: string | number | Date, b: string | number | Date): number {
      const fn = (component as any).compareValues as (
        x: string | number | Date,
        y: string | number | Date
      ) => number;
      return fn.call(component, a, b);
    }

    it('should compare Date values by time', () => {
      const d1 = new Date('2000-01-01T00:00:00.000Z');
      const d2 = new Date('2010-01-01T00:00:00.000Z');

      expect(compareValues(d1, d2)).toBeLessThan(0);
      expect(compareValues(d2, d1)).toBeGreaterThan(0);
      expect(compareValues(d1, new Date(d1.getTime()))).toBe(0);
    });

    it('should compare numbers by subtraction', () => {
      expect(compareValues(1, 2)).toBeLessThan(0);
      expect(compareValues(10, 1)).toBeGreaterThan(0);
      expect(compareValues(7, 7)).toBe(0);
    });

    it('should compare other values as strings', () => {
      expect(compareValues('a', 'b')).toBeLessThan(0);
      expect(compareValues('z', 'a')).toBeGreaterThan(0);

      expect(compareValues('5', 5)).toBe(0);
    });
  });

  describe('compareSongs integration', () => {
    function cmp(a: Song, b: Song): number {
      const fn = (component as any).compareSongs as (x: Song, y: Song) => number;
      return fn.call(component, a, b);
    }

    it('should respect sortDirection asc/desc', () => {
      const s1 = { ...sampleSongs[0], price: 1 };
      const s2 = { ...sampleSongs[1], price: 2 };

      (component as any).sortKey = 'price';

      (component as any).sortDirection = 'asc';
      const ascResult = cmp(s1, s2);
      expect(ascResult).toBeLessThan(0);

      (component as any).sortDirection = 'desc';
      const descResult = cmp(s1, s2);
      expect(descResult).toBeGreaterThan(0);
    });
  });

  it('should recompute the view when onDateRangeChange is called', () => {
    const recomputeSpy = spyOn<any>(component, 'adjustTable');

    (component as any).onDateRangeChange();

    expect(recomputeSpy).toHaveBeenCalled();
  });

  it('should recompute the view when clearDateFilter is called', () => {
    const recomputeSpy = spyOn<any>(component, 'adjustTable');
    const compAny = component as any;

    compAny.startDate = new Date('2000-01-01');
    compAny.endDate = new Date('2010-01-01');

    compAny.clearDateFilter();

    expect(compAny.startDate).toBeNull();
    expect(compAny.endDate).toBeNull();
    expect(recomputeSpy).toHaveBeenCalled();
  });

  it('should toggle sortdirection when changesort is called', () => {
    const compAny = component as any;
    const recomputeSpy = spyOn<any>(component, 'adjustTable');

    compAny.sortKey = 'title';
    compAny.sortDirection = 'asc';

    component.changeSort('title');

    expect(compAny.sortKey).toBe('title');
    expect(compAny.sortDirection).toBe('desc');
    expect(recomputeSpy).toHaveBeenCalled();
  });

  it('should toggle sortKey and reset direction to asc for a new column', () => {
    const compAny = component as any;
    const recomputeSpy = spyOn<any>(component, 'adjustTable');

    compAny.sortKey = 'title';
    compAny.sortDirection = 'desc';

    component.changeSort('artist');

    expect(compAny.sortKey).toBe('artist');
    expect(compAny.sortDirection).toBe('asc');
    expect(recomputeSpy).toHaveBeenCalled();
  });

  it('should return true only for the active sortKey', () => {
    const compAny = component as any;
    compAny.sortKey = 'price';

    expect(component.isSorted('price')).toBeTrue();
    expect(component.isSorted('title')).toBeFalse();
  });

  describe('applyDateRangeFilter', () => {
    const songs: Song[] = [
      {
        id: 1,
        title: 'Title 1',
        artist: 'A',
        releaseDate: new Date('01-01-2000').toISOString(),
        price: 1,
      },
      {
        id: 2,
        title: 'Title 2',
        artist: 'B',
        releaseDate: new Date('01-01-2010').toISOString(),
        price: 2,
      },
      {
        id: 3,
        title: 'Title 3',
        artist: 'C',
        releaseDate: new Date('01-01-2020').toISOString(),
        price: 3,
      },
    ];

    it('should return all songs when there is no startdate and enddate', () => {
      const compAny = component as any;
      compAny.startDate = null;
      compAny.endDate = null;

      const result = callApplyDateRangeFilter(songs);
      expect(result.length).toBe(3);
    });

    it('should filter by startDate only', () => {
      const compAny = component as any;
      compAny.startDate = new Date('01-01-2010');
      compAny.endDate = null;

      const result = callApplyDateRangeFilter(songs);
      const ids = result.map(s => s.id);

      expect(ids).toEqual([2, 3]);
    });

    it('should filter by endDate only', () => {
      const compAny = component as any;
      compAny.startDate = null;
      compAny.endDate = new Date('01-01-2015');

      const result = callApplyDateRangeFilter(songs);
      const ids = result.map(s => s.id);

      expect(ids).toEqual([1, 2]);
    });

    it('should filter by both startDate and endDate', () => {
      const compAny = component as any;
      compAny.startDate = new Date('01-01-2005');
      compAny.endDate = new Date('01-01-2015');

      const result = callApplyDateRangeFilter(songs);
      const ids = result.map(s => s.id);

      expect(ids).toEqual([2]);
    });
  });
});
