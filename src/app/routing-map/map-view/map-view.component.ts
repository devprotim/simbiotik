import { Component } from '@angular/core';

interface Location {
  name: string;
  x: number;
  y: number;
}

interface RouteInfo {
  distance: number;
  duration: number;
  type: string;
  traffic: string;
}

interface RouteLine {
  x1: number;
  y1: number;
  width: number;
  angle: number;
}

@Component({
  selector: 'app-map-view',
  templateUrl: './map-view.component.html',
  styleUrls: ['./map-view.component.css']
})
export class MapViewComponent {
  fromLocation = '';
  toLocation = '';
  isCalculating = false;
  routeInfo: RouteInfo | null = null;
  routeLine: RouteLine = { x1: 0, y1: 0, width: 0, angle: 0 };

  locations: Location[] = [
    { name: 'New York', x: 100, y: 80 },
    { name: 'Los Angeles', x: 50, y: 180 },
    { name: 'Chicago', x: 150, y: 120 },
    { name: 'Miami', x: 200, y: 220 },
    { name: 'Seattle', x: 80, y: 50 },
    { name: 'Denver', x: 120, y: 150 }
  ];

  calculateRoute(): void {
    if (!this.fromLocation || !this.toLocation) return;

    this.isCalculating = true;
    this.routeInfo = null;

    // Simulate route calculation
    setTimeout(() => {
      const fromLoc = this.locations.find(l => l.name === this.fromLocation);
      const toLoc = this.locations.find(l => l.name === this.toLocation);

      if (fromLoc && toLoc) {
        // Calculate distance using Pythagorean theorem (simplified)
        const dx = toLoc.x - fromLoc.x;
        const dy = toLoc.y - fromLoc.y;
        const pixelDistance = Math.sqrt(dx * dx + dy * dy);
        
        // Convert to realistic values
        const distance = Math.round(pixelDistance * 10); // Simulate km
        const duration = Math.round(distance * 1.2); // Simulate minutes
        
        this.routeInfo = {
          distance,
          duration,
          type: distance > 500 ? 'Highway' : 'City Roads',
          traffic: distance > 800 ? 'Heavy' : distance > 400 ? 'Moderate' : 'Light'
        };

        // Calculate route line for visual
        this.routeLine = {
          x1: fromLoc.x + 10,
          y1: fromLoc.y + 10,
          width: pixelDistance,
          angle: Math.atan2(dy, dx) * 180 / Math.PI
        };
      }

      this.isCalculating = false;
    }, 1500);
  }
}
