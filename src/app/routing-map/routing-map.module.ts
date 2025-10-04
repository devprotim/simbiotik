import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { RoutingMapRoutingModule } from './routing-map-routing.module';
import { MapViewComponent } from './map-view/map-view.component';


@NgModule({
  declarations: [
    MapViewComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RoutingMapRoutingModule
  ]
})
export class RoutingMapModule { }
