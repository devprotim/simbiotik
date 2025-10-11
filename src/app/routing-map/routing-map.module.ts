import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { RoutingMapRoutingModule } from './routing-map-routing.module';
import { MapViewComponent } from './map-view/map-view.component';


@NgModule({
  declarations: [
    MapViewComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    RoutingMapRoutingModule
  ]
})
export class RoutingMapModule { }
