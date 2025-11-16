import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable, of} from "rxjs";
import {delay, map, finalize, tap} from "rxjs/operators";

export interface Todo {
  id: number;
  task: string;
  priority: 1 | 2 | 3;
}

let mockData: Todo[] = [
  { id: 0, task: 'Implement loading - frontend only', priority: 1 },
  { id: 1, task: 'Implement search - frontend only', priority: 2 },
  { id: 2, task: 'Implement delete on click - frontend only', priority: 1 },
  { id: 3, task: 'Replace mock service by integrating backend', priority: 3 },
];

function removeFromMockData(id: number) {
  mockData = mockData.filter(todo => todo.id !== id);
}

function searchInMockData(query: string) {
  return mockData.filter(todo => todo.task.trim().toLowerCase().includes(query));
}

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private todosSubject = new BehaviorSubject<Todo[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  
  readonly todos$ = this.todosSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  

  getAll(): Observable<Todo[]> {
    this.loadingSubject.next(true);

    return of(undefined).pipe(
      delay(2_000), 
      map(() => mockData), 
      tap((todos) => this.todosSubject.next(todos)),
      finalize(()=> this.loadingSubject.next(false))
    );
  }

  search(query: string): Observable<Todo[]> {
    this.loadingSubject.next(true);
    const trimmed = query.trim().toLowerCase();

    return of(undefined).pipe(
      delay(200),
      map(() => {
        if (!trimmed) {
          return mockData; 
        }
        return searchInMockData(trimmed);
      }),
      tap((results) => this.todosSubject.next(results)),
      finalize(()=> this.loadingSubject.next(false))
    );
  }

  remove(id: number): Observable<void> {
    this.loadingSubject.next(true);
    return new Observable<void>(observer => {
      setTimeout(() => {
        if (Math.random() < .8) {
          removeFromMockData(id);
          this.todosSubject.next(mockData);
          observer.next();
        } else {
          observer.error('Failed');
        }
        this.loadingSubject.next(false)
        observer.complete();
      }, 2_000)
    })
  }
}
