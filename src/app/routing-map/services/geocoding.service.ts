import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
  place_id: string;
}

export interface LocationData {
  name: string;
  lat: number;
  lon: number;
}

@Injectable({
  providedIn: 'root'
})
export class GeocodingService {
  private readonly baseUrl = 'https://nominatim.openstreetmap.org';

  constructor(private http: HttpClient) {}

  searchLocations(query: string, limit: number = 5): Observable<NominatimResult[]> {
    if (!query || query.length < 3) {
      return of([]);
    }

    const url = `${this.baseUrl}/search?format=json&q=${encodeURIComponent(query)}&limit=${limit}`;
    return this.http.get<NominatimResult[]>(url).pipe(
      catchError(() => of([]))
    );
  }

  reverseGeocode(lat: number, lon: number): Observable<LocationData | null> {
    const url = `${this.baseUrl}/reverse?format=json&lat=${lat}&lon=${lon}`;
    
    return this.http.get<any>(url).pipe(
      map(result => ({
        name: result.display_name || `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
        lat: lat,
        lon: lon
      })),
      catchError(() => of(null))
    );
  }
}