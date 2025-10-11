import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Subject } from 'rxjs';
import * as L from 'leaflet';
import { GeocodingService, NominatimResult } from '../services/geocoding.service';
import { RoutingService, RouteInfo } from '../services/routing.service';

@Component({
  selector: 'app-map-view',
  templateUrl: './map-view.component.html',
  styleUrls: ['./map-view.component.css']
})
export class MapViewComponent implements OnInit, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef;

  private map!: L.Map;
  private fromMarker?: L.Marker;
  private toMarker?: L.Marker;
  private routeLine?: L.Polyline;

  fromQuery = '';
  toQuery = '';
  fromSuggestions: NominatimResult[] = [];
  toSuggestions: NominatimResult[] = [];
  showFromSuggestions = false;
  showToSuggestions = false;

  routeInfo: RouteInfo | null = null;
  routeError = false;

  private fromSearchSubject = new Subject<string>();
  private toSearchSubject = new Subject<string>();

  constructor(
    private geocodingService: GeocodingService,
    private routingService: RoutingService
  ) {
    this.setupSearchStreams();
  }

  ngOnInit() {
    this.initializeMap();
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }

  private initializeMap() {
    // Fix Leaflet default marker icons
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });

    this.map = L.map(this.mapContainer.nativeElement).setView([50.8503, 4.3517], 6);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    // Ensure map renders properly
    setTimeout(() => {
      this.map.invalidateSize();
    }, 100);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.onMapClick(e.latlng);
    });
  }

  private setupSearchStreams() {
    this.fromSearchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => this.geocodingService.searchLocations(query))
    ).subscribe(results => {
      this.fromSuggestions = results;
      this.showFromSuggestions = results.length > 0;
    });

    this.toSearchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => this.geocodingService.searchLocations(query))
    ).subscribe(results => {
      this.toSuggestions = results;
      this.showToSuggestions = results.length > 0;
    });
  }

  onFromInputChange(value: string) {
    this.fromQuery = value;
    this.fromSearchSubject.next(value);
  }

  onToInputChange(value: string) {
    this.toQuery = value;
    this.toSearchSubject.next(value);
  }

  selectFromLocation(suggestion: NominatimResult) {
    this.fromQuery = suggestion.display_name;
    this.showFromSuggestions = false;
    this.addMarker(parseFloat(suggestion.lat), parseFloat(suggestion.lon), 'from');
  }

  selectToLocation(suggestion: NominatimResult) {
    this.toQuery = suggestion.display_name;
    this.showToSuggestions = false;
    this.addMarker(parseFloat(suggestion.lat), parseFloat(suggestion.lon), 'to');
  }

  private addMarker(lat: number, lon: number, type: 'from' | 'to') {
    if (type === 'from') {
      if (this.fromMarker) this.map.removeLayer(this.fromMarker);
      this.fromMarker = L.marker([lat, lon]).addTo(this.map);
    } else {
      if (this.toMarker) this.map.removeLayer(this.toMarker);
      this.toMarker = L.marker([lat, lon]).addTo(this.map);
    }
    
    // Navigate map to show markers
    this.navigateToMarkers();
    
    // Calculate route if both markers exist
    if (this.fromMarker && this.toMarker) {
      this.calculateRoute();
    }
  }

  private navigateToMarkers() {
    const markers = [];
    if (this.fromMarker) markers.push(this.fromMarker);
    if (this.toMarker) markers.push(this.toMarker);
    
    if (markers.length === 1) {
      // Single marker - center on it
      const marker = markers[0];
      this.map.setView(marker.getLatLng(), 12);
    } else if (markers.length === 2) {
      // Two markers - fit bounds to show both
      const group = new L.FeatureGroup(markers);
      this.map.fitBounds(group.getBounds().pad(0.1));
    }
  }

  private calculateRoute() {
    if (!this.fromMarker || !this.toMarker) return;

    const fromLatLng = this.fromMarker.getLatLng();
    const toLatLng = this.toMarker.getLatLng();

    this.routingService.calculateRoute(
      fromLatLng.lat, fromLatLng.lng,
      toLatLng.lat, toLatLng.lng
    ).subscribe(route => {
      this.routeError = false;
      
      if (route) {
        this.routeInfo = route;
        this.drawRoute(route.geometry);
      } else {
        this.routeError = true;
        this.routeInfo = null;
        this.clearRoute();
      }
    });
  }

  private drawRoute(geometry: [number, number][]) {
    // Remove existing route
    this.clearRoute();
    
    // Draw new route
    this.routeLine = L.polyline(geometry, {
      color: '#3388ff',
      weight: 5,
      opacity: 0.7
    }).addTo(this.map);

    // Navigate to show the entire route
    const routeBounds = this.routeLine.getBounds();
    this.map.fitBounds(routeBounds.pad(0.1));
  }

  private clearRoute() {
    if (this.routeLine) {
      this.map.removeLayer(this.routeLine);
      this.routeLine = undefined;
    }
  }

  formatDistance(meters: number): string {
    if (meters < 1000) {
      return `${Math.round(meters)} m`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
  }

  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }

  private onMapClick(latlng: L.LatLng) {
    this.geocodingService.reverseGeocode(latlng.lat, latlng.lng).subscribe(locationData => {
      if (!locationData) return;

      if (!this.fromMarker) {
        this.fromQuery = locationData.name;
        this.addMarker(latlng.lat, latlng.lng, 'from');
      } else if (!this.toMarker) {
        this.toQuery = locationData.name;
        this.addMarker(latlng.lat, latlng.lng, 'to');
      } else {
        this.toQuery = locationData.name;
        this.addMarker(latlng.lat, latlng.lng, 'to');
      }
    });
  }

  hideSuggestions(type: 'from' | 'to') {
    setTimeout(() => {
      if (type === 'from') {
        this.showFromSuggestions = false;
      } else {
        this.showToSuggestions = false;
      }
    }, 200);
  }
}
