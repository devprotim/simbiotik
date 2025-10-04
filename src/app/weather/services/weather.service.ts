import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface WeatherData {
  city: string;
  temperature: number;
  description: string;
  icon: string;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
}

export interface ForecastDay {
  date: Date;
  dayName: string;
  avgTemperature: number;
  description: string;
  icon: string;
  minTemp: number;
  maxTemp: number;
}

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private readonly API_KEY = environment.openWeatherMapApiKey;
  private readonly BASE_URL = 'https://api.openweathermap.org/data/2.5';
  constructor(private http: HttpClient) { }

  getCurrentWeatherByCity(city: string): Observable<WeatherData> {
    const url = `${this.BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${this.API_KEY}&units=metric`;

    return this.http.get<any>(url).pipe(
      map(response => this.mapCurrentWeatherResponse(response))
    );
  }

  getCurrentWeatherByCoordinates(lat: number, lon: number): Observable<WeatherData> {
    const url = `${this.BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${this.API_KEY}&units=metric`;

    return this.http.get<any>(url).pipe(
      map(response => this.mapCurrentWeatherResponse(response))
    );
  }

  getForecastByCity(city: string): Observable<ForecastDay[]> {
    const url = `${this.BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${this.API_KEY}&units=metric`;

    return this.http.get<any>(url).pipe(
      map(response => this.processForecastData(response.list))
    );
  }

  getForecastByCoordinates(lat: number, lon: number): Observable<ForecastDay[]> {
    const url = `${this.BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${this.API_KEY}&units=metric`;

    return this.http.get<any>(url).pipe(
      map(response => this.processForecastData(response.list))
    );
  }

  private mapCurrentWeatherResponse(response: any): WeatherData {
    return {
      city: response.name,
      temperature: Math.round(response.main.temp),
      description: response.weather[0].description,
      icon: response.weather[0].icon,
      feelsLike: Math.round(response.main.feels_like),
      humidity: response.main.humidity,
      windSpeed: response.wind.speed,
      pressure: response.main.pressure
    };
  }

  private processForecastData(forecastList: any[]): ForecastDay[] {
    const dailyData: { [key: string]: any[] } = {};

    // Group forecasts by date
    forecastList.forEach(item => {
      const date = new Date(item.dt * 1000);
      const dateKey = date.toDateString();

      if (!dailyData[dateKey]) {
        dailyData[dateKey] = [];
      }
      dailyData[dateKey].push(item);
    });

    const result: ForecastDay[] = [];
    const today = new Date().toDateString();

    Object.keys(dailyData).forEach(dateKey => {
      if (dateKey === today) return; // Skip today

      const dayForecasts = dailyData[dateKey];
      const date = new Date(dateKey);

      // Calculate average temperature and get most common weather condition
      const temps = dayForecasts.map(f => f.main.temp);
      const minTemp = Math.round(Math.min(...temps));
      const maxTemp = Math.round(Math.max(...temps));
      const avgTemp = Math.round(temps.reduce((a, b) => a + b, 0) / temps.length);

      // Get the weather condition from midday forecast (closest to 12:00)
      const middayForecast = dayForecasts.reduce((prev, curr) => {
        const prevHour = new Date(prev.dt * 1000).getHours();
        const currHour = new Date(curr.dt * 1000).getHours();
        return Math.abs(currHour - 12) < Math.abs(prevHour - 12) ? curr : prev;
      });

      result.push({
        date: date,
        dayName: date.toLocaleDateString('en-US', { weekday: 'long' }),
        avgTemperature: avgTemp,
        description: middayForecast.weather[0].description,
        icon: middayForecast.weather[0].icon,
        minTemp: minTemp,
        maxTemp: maxTemp
      });
    });

    return result.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 4);
  }


}