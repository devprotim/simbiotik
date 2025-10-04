import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { WeatherService, WeatherData, ForecastDay } from '../services/weather.service';

@Component({
  selector: 'app-weather-dashboard',
  templateUrl: './weather-dashboard.component.html',
  styleUrls: ['./weather-dashboard.component.css']
})
export class WeatherDashboardComponent implements OnInit, OnDestroy {
  cityName = '';
  weatherData: WeatherData | null = null;
  forecastData: ForecastDay[] = [];
  isLoading = false;
  isForecastLoading = false;
  errorMessage = '';
  currentCity = 'Bengaluru';

  loadingProgress = 0;
  hasError = false;
  forecastError = false;

  private searchSubject = new Subject<string>();
  private subscriptions = new Subscription();

  constructor(private weatherService: WeatherService) { }

  ngOnInit(): void {
    // Setup debounced search
    this.setupDebouncedSearch();
    
    // Load default city
    this.loadCurrentWeather(this.currentCity);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private setupDebouncedSearch(): void {
    const searchSubscription = this.searchSubject.pipe(
      debounceTime(500), // Wait 500ms after user stops typing
      distinctUntilChanged(), // Only search if the term actually changed
      switchMap(city => {
        if (!city.trim()) {
          return of(null);
        }
        
        this.isLoading = true;
        this.errorMessage = '';
        this.hasError = false;
        
        return this.weatherService.getCurrentWeatherByCity(city.trim()).pipe(
          catchError(error => {
            this.handleWeatherError(error, city);
            return of(null);
          })
        );
      })
    ).subscribe(weatherData => {
      this.isLoading = false;
      
      if (weatherData) {
        this.weatherData = weatherData;
        this.currentCity = weatherData.city;
        this.loadForecastData(weatherData.city);
      }
    });

    this.subscriptions.add(searchSubscription);
  }

  onCityNameChange(): void {
    this.searchSubject.next(this.cityName);
  }

  searchWeather(): void {
    if (!this.cityName.trim()) {
      this.errorMessage = 'Please enter a city name';
      return;
    }

    this.loadCurrentWeather(this.cityName.trim());
  }

  loadCurrentWeather(city: string): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.hasError = false;
    this.loadingProgress = 0;

    // Progress bar
    const progressInterval = setInterval(() => {
      this.loadingProgress += 15;
      if (this.loadingProgress >= 90) {
        clearInterval(progressInterval);
      }
    }, 100);

    const weatherSubscription = this.weatherService.getCurrentWeatherByCity(city).pipe(
      catchError(error => {
        this.handleWeatherError(error, city);
        return of(null);
      })
    ).subscribe(weatherData => {
      clearInterval(progressInterval);
      this.loadingProgress = 100;

      if (weatherData) {
        this.weatherData = weatherData;
        this.currentCity = weatherData.city;
        this.cityName = '';
        this.loadForecastData(city);
      }

      setTimeout(() => {
        this.isLoading = false;
        this.loadingProgress = 0;
      }, 200);
    });

    this.subscriptions.add(weatherSubscription);
  }

  private handleWeatherError(error: any, city: string): void {
    this.hasError = true;

    if (error.status === 404) {
      this.errorMessage = `City "${city}" not found. Please check the spelling and try again.`;
    } else if (error.status === 401) {
      this.errorMessage = 'Invalid API key.';
    } else {
      this.errorMessage = `Failed to fetch weather data for "${city}". Please try again later.`;
    }
  }



  loadForecastData(city: string): void {
    this.isForecastLoading = true;
    this.forecastError = false;

    const forecastSubscription = this.weatherService.getForecastByCity(city).pipe(
      catchError(() => {
        this.forecastError = true;
        this.forecastData = [];
        return of([]);
      })
    ).subscribe(forecastData => {
      this.forecastData = forecastData;
      this.isForecastLoading = false;
    });

    this.subscriptions.add(forecastSubscription);
  }



  retryWeatherLoad(): void {
    this.loadCurrentWeather(this.currentCity);
  }

  retryForecastLoad(): void {
    this.loadForecastData(this.currentCity);
  }

  refreshWeather(): void {
    this.loadCurrentWeather(this.currentCity);
  }


}