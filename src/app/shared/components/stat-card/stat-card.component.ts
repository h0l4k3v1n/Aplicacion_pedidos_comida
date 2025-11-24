import { Component, Input } from '@angular/core';

interface Trend {
  value: string;
  positive: boolean;
}

@Component({
  selector: 'app-stat-card',
  templateUrl: './stat-card.component.html',
  styleUrls: ['./stat-card.component.css'],
})
export class StatCardComponent {
  @Input() title: string = '';
  @Input() value: string = '';
  @Input() icon: string = '';
  @Input() trend?: Trend;
  @Input() description?: string;
}
