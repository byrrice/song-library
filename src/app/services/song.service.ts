import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { Song } from '../models/song.model';

const INITIAL_SONGS: Song[] = [
  {
    id: 1,
    title: 'Houdini',
    artist: 'Foster the People',
    releaseDate: '05-15-2012',
    price: 3,
  },
  {
    id: 2,
    title: 'Mundo',
    artist: 'IV of Spades',
    releaseDate: '02-13-2018',
    price: 2,
  },
  {
    id: 3,
    title: 'The Moon Represents My Heart',
    artist: 'Teresa Teng',
    releaseDate: '12-19-1977',
    price: 12,
  },
  {
    id: 4,
    title: 'Si Veo a Tu Mama',
    artist: 'Bad Bunny',
    releaseDate: '02-29-2020',
    price: 5,
  },
  {
    id: 5,
    title: 'Kids',
    artist: 'MGMT',
    releaseDate: '10-13-2008',
    price: 1,
  },
];

@Injectable({
  providedIn: 'root',
})
export class SongService {
  private songsSubject = new BehaviorSubject<Song[]>(INITIAL_SONGS);
  readonly songs$ = this.songsSubject.asObservable();

  constructor() { }

  // The 20% chance of failure
  private shouldFail(): boolean {
    return Math.random() < 0.2;
  }

  getSongs(): Observable<Song[]> {
    return this.songs$;
  }

  addSong(song: Omit<Song, 'id'>): Observable<void> {
    return of(null).pipe(
      delay(300),
      map(() => {
        if (this.shouldFail()) {
          throw new Error('Failed to save song. Please try again.');
        }
        const current = this.songsSubject.value;
        const nextId = current.length ? Math.max(...current.map(s => s.id)) + 1 : 1
        const newSong: Song = { ...song, id: nextId };
        this.songsSubject.next([...current, newSong]);
        return;
      })
    );
  }

  updateSong(song: Song): Observable<void> {
    return of(null).pipe(
      delay(300),
      map(() => {
        if (this.shouldFail()) {
          throw new Error('Failed to update song. Please try again.');
        }
        const current = this.songsSubject.value;
        const updated = current.map(s => (s.id === song.id ? song : s));
        this.songsSubject.next(updated);
        return;
      })
    );
  }

  deleteSong(id: number): Observable<void> {
    return of(null).pipe(
      delay(300),
      map(() => {
        if (this.shouldFail()) {
          throw new Error('Failed to delete song. Please try again.');
        }
        const current = this.songsSubject.value;
        const filteredSong = current.filter(s => s.id !== id);
        this.songsSubject.next(filteredSong);
        return;
      })
    );
  }
}
