import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable, of} from "rxjs";
import { finalize, tap} from "rxjs/operators";
import { environment } from 'src/environments/environment';
import {HttpClient, HttpParams} from '@angular/common/http';

export interface Todo {
  id: number;
  task: string;
  priority: 1 | 2 | 3;
}





@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private readonly baseUrl = `${environment.apiUrl}/todos`
  private todosSubject = new BehaviorSubject<Todo[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  
  readonly todos$ = this.todosSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  
  constructor(private http: HttpClient) {}

  getAll(): Observable<Todo[]> {
    this.loadingSubject.next(true);

    return this.http.get<Todo[]>(this.baseUrl).pipe(
      tap((todos) => this.todosSubject.next(todos)),
      finalize(()=> this.loadingSubject.next(false))
    );
  }

  search(query: string): Observable<Todo[]> {
    this.loadingSubject.next(true);

    let params = new HttpParams;
    if (query && query.trim()) {
      params = params.set('query', query);
    }

    return this.http.get<Todo[]>(this.baseUrl, {params}).pipe(
      tap(results => this.todosSubject.next(results)),
      finalize(() => this.loadingSubject.next(false))
    )
  }

  remove(id: number): Observable<void> {
    this.loadingSubject.next(true);
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(()=> {
        const current = this.todosSubject.value.filter(todo => todo.id !== id);
        this.todosSubject.next(current);
      }),
      finalize(()=> this.loadingSubject.next(false))
    ) 
  }
}
