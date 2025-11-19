import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { SongService } from './song.service';
import { Song } from '../models/song.model';

describe('SongService', () => {
  let service: SongService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SongService],
    });

    service = TestBed.inject(SongService);
  });

  function getCurrentSongs(): Song[] {
    let songs: Song[] = [];
    service.getSongs().subscribe(s => (songs = s));
    return songs;
  }

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load the initial 5 songs', () => {
    const songs = getCurrentSongs();
    expect(songs.length).toBe(5);
  });

  //ADD SONG
  it('should add a song when addSong succeeds', fakeAsync(() => {

    // force "api" to be successful
    spyOn<any>(service, 'shouldFail').and.returnValue(false);

    const initialSongs = getCurrentSongs();
    expect(initialSongs.length).toBe(5);

    const newSongData = {
      title: 'New Song',
      artist: 'New Artist',
      releaseDate: '2020-01-01',
      price: 1,
    };

    service.addSong(newSongData).subscribe({});

    tick(300);

    const modifiedSongs = getCurrentSongs();
    expect(modifiedSongs.length).toBe(6);
    const newSong = modifiedSongs.find(s => s.title === 'New Song');
    expect(newSong!.price).toBe(1);
  }));

  it('should throw an Error when addSong fails', fakeAsync(() => {

    // force "api" to fail
    spyOn<any>(service, 'shouldFail').and.returnValue(true);

    const initialSongs = getCurrentSongs();
    expect(initialSongs.length).toBe(5);

    let error: Error | null = null;

    service
      .addSong({
        title: 'New Song',
        artist: 'New Artist',
        releaseDate: '2020-01-01',
        price: 1,
      })
      .subscribe({
        next: () => fail('expected error'),
        error: err => (error = err),
      });

    tick(300);

    expect(error!.message).toContain('Failed to save song');

    const modifiedSongs = getCurrentSongs();
    expect(modifiedSongs.length).toBe(5);
  }));

  // UpdateSong
  it('should update a song when updateSong succeeds', fakeAsync(() => {
    spyOn<any>(service, 'shouldFail').and.returnValue(false);

    const initialSong = getCurrentSongs()[0];

    const updatedSong: Song = {
      ...initialSong,
      title: 'New Title',
    };


    service.updateSong(updatedSong).subscribe({
    });

    tick(300);

    const updatedSongs = getCurrentSongs();
    const song = updatedSongs.find(s => s.id === initialSong.id);
    expect(song!.title).toBe('New Title');
  }));

  it('should throw an Error when updateSong fails', fakeAsync(() => {
    spyOn<any>(service, 'shouldFail').and.returnValue(true);

    const initialSong = getCurrentSongs()[0];

    const updatedSong: Song = {
      ...initialSong,
      title: 'New title',
    };

    let error: Error | null = null;

    service.updateSong(updatedSong).subscribe({
      next: () => fail('expected error'),
      error: err => (error = err),
    });

    tick(300);

    expect(error).toBeTruthy();
    expect(error!.message).toContain('Failed to update song');

    const updatedSongs = getCurrentSongs();
    const song = updatedSongs.find(s => s.id === initialSong.id);
    expect(song!.title).toBe(initialSong.title);
  }));

  // DeleteSong
  it('should delete a song when deleteSong succeeds', fakeAsync(() => {
    spyOn<any>(service, 'shouldFail').and.returnValue(false);

    const deletedSong = getCurrentSongs()[0].id;

    service.deleteSong(deletedSong).subscribe({
    });

    tick(300);


    const modifiedSongs = getCurrentSongs();
    expect(modifiedSongs.find(s => s.id === deletedSong)).toBeUndefined();
  }));

  it('should throw an error when deleteSong fails', fakeAsync(() => {
    spyOn<any>(service, 'shouldFail').and.returnValue(true);

    const initialSongs = getCurrentSongs();
    const deletedSong = initialSongs[0].id;

    let error: Error | null = null;

    service.deleteSong(deletedSong).subscribe({
      next: () => fail('Api Error'),
      error: err => (error = err),
    });

    tick(300);

    expect(error!.message).toContain('Failed to delete song');

    const modifiedSongs = getCurrentSongs();
    expect(modifiedSongs.length).toBe(initialSongs.length);
    expect(modifiedSongs.find(s => s.id === deletedSong)).toBeTruthy();
  }));
});
