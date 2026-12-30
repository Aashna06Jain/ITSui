import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-owner-dashboard',
  standalone: false,
  templateUrl: './owner-dashboard.html',
  styleUrl: './owner-dashboard.css'
})
export class OwnerDashboard {

  // text typed in the header search bar
  searchText = signal('');

  onSearch(text: string): void {
    this.searchText.set(text);
  }
}