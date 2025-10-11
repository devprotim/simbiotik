# Location Search & Selection Component

This component provides location search and selection functionality using OpenStreetMap and Nominatim Geocoding API.

## Features

### 🔍 Location Search
- **From** and **To** input fields with autocomplete
- Real-time search suggestions using Nominatim Geocoding API
- Debounced search (300ms) to optimize API calls
- Minimum 3 characters required for search

### 🗺️ Interactive Map
- OpenStreetMap tiles integration using Leaflet
- Click-to-select locations on map
- Custom markers for origin (🟢) and destination (🔴)
- Automatic map fitting to show selected locations
- Reverse geocoding for clicked locations

### 🎯 User Experience
- Clear buttons to remove selected locations
- Responsive design for mobile devices
- Popup tooltips showing location details
- Smooth animations and transitions

## API Endpoints

### OpenStreetMap Tiles
```
https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
```

### Nominatim Geocoding
```
https://nominatim.openstreetmap.org/search?format=json&q={query}&limit=5
https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}
```

## Dependencies

- **Leaflet**: Interactive map library
- **Angular HttpClient**: API communication
- **Angular FormsModule**: Two-way data binding
- **RxJS**: Reactive programming for search streams

## Usage

1. Type in the "From" or "To" input fields to search for locations
2. Select from autocomplete suggestions
3. Or click directly on the map to select locations
4. Use clear buttons (×) to remove selected locations

## Component Structure

```
routing-map/
├── map-view/
│   ├── map-view.component.ts    # Main component logic
│   ├── map-view.component.html  # Template
│   └── map-view.component.css   # Styles
├── services/
│   └── geocoding.service.ts     # Geocoding API service
└── routing-map.module.ts        # Module configuration
```

## Responsive Design

- Desktop: Full-width search panel with 500px map height
- Mobile: Optimized padding and 400px map height
- Touch-friendly interface for mobile map interaction