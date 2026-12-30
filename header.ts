import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {

  // parent decides if the search bar is shown (dashboards: yes, forms: no)
  @Input() showSearch = false;

  // sends the typed text up to the parent page
  @Output() search = new EventEmitter<string>();

  searchText = '';

  onSearch(): void {
    this.search.emit(this.searchText);
  }
}