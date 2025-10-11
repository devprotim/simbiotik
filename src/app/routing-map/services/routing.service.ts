import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface RouteInfo {
  distance: number; // in meters
  duration: number; // in seconds
  geometry: [number, number][];
}

@Injectable({
  providedIn: 'root'
})
export class RoutingService {
  private readonly baseUrl = 'https://router.project-osrm.org/route/v1/driving';

  constructor(private http: HttpClient) {}

  calculateRoute(fromLat: number, fromLon: number, toLat: number, toLon: number): Observable<RouteInfo | null> {
    const url = `${this.baseUrl}/${fromLon},${fromLat};${toLon},${toLat}?overview=full&geometries=geojson`;
    
    return this.http.get<any>(url).pipe(
      map(response => {
        if (response.routes && response.routes.length > 0) {
          const route = response.routes[0];
          return {
            distance: route.distance,
            duration: route.duration,
            geometry: route.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]]) // Swap lon,lat to lat,lon
          };
        }
        return null;
      }),
      catchError(() => of(null))
    );
  }
}