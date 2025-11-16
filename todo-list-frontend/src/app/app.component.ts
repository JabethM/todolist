import { Component, OnInit } from '@angular/core';
import { Todo, TodoService } from "./todo.service";
import { Observable } from "rxjs";

@Component({
  selector: 'app-root',
  template: `
    <div class="title">
      <h1>
        A list of TODOs
      </h1>
    </div>
    <div class="list">
      <p class="error" *ngIf="failedDeleteId!==null">
        Something went wrong, please try again.
      </p>
      <app-search-bar (search)="onSearch($event)"></app-search-bar>
      <app-progress-bar *ngIf="loading$ | async"></app-progress-bar>
      <app-todo-item 
        *ngFor="let todo of todos$ | async" 
        [item]="todo"
        [hasError]="failedDeleteId===todo.id"
        (remove)="onRemove($event)"
        >
      </app-todo-item>
    </div>
  `,
  styleUrls: ['app.component.scss']
})
export class AppComponent implements OnInit {

  readonly todos$: Observable<Todo[]>;
  readonly loading$: Observable<boolean>;
  failedDeleteId : number | null = null;

  constructor(private todoService: TodoService) {
    this.todos$ = todoService.todos$;
    this.loading$ = todoService.loading$;
  }

  ngOnInit(): void {
    this.todoService.getAll().subscribe();
  }

  onSearch(query: string): void {
    this.todoService.search(query).subscribe()
  }
  onRemove(id: number): void {
    this.todoService.remove(id).subscribe({
      next: () => {
        this.failedDeleteId = null;
      },
      error: () => {
        console.error("Error while removing Todo: ", id)
        this.failedDeleteId = id;
      }
    })
    
  }
}
