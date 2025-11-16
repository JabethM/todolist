import { Component, EventEmitter, OnInit, OnDestroy, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import {Subject} from "rxjs";
import { debounceTime, distinctUntilChanged, map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-search-bar',
  template: `
    <input type="text" [formControl]="searchControl" placeholder="Search..."/>
  `,
  styleUrls: ['search-bar.component.scss']
})
export class SearchBarComponent implements OnInit, OnDestroy {
  @Output() search = new EventEmitter<string>();

  searchControl = new FormControl('');
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      map(q => (q ?? '').trim()),
      takeUntil(this.destroy$)
    ).subscribe(q => this.search.emit(q));
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
