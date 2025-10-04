import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { WeatherRoutingModule } from './weather-routing.module';
import { WeatherDashboardComponent } from './weather-dashboard/weather-dashboard.component';


@NgModule({
  declarations: [
    WeatherDashboardComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    WeatherRoutingModule
  ]
})
export class WeatherModule { }
