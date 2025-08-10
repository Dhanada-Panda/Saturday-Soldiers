import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  username = '';
  password = '';
  token: string | null = null;

  flights: any[] = [];
  newFlight = {
    planeid: '',
    planename: '',
    source: '',
    destination: '',
    price: '',
    startTime: '',
    arrivalTime: '',
    totalTime: ''
  };

  editingFlightId: string | null = null;

  constructor(private http: HttpClient , private router: Router) {}

  ngOnInit(): void {
    this.token = localStorage.getItem('token');
    if (this.token) {
      this.loadFlights();
    }
  }

  login() {
    this.http.post<{ token: string }>('http://localhost:3000/api/admin/login', {
      username: this.username,
      password: this.password
    }).subscribe({
      next: (res) => {
        this.token = res.token;
        localStorage.setItem('token', res.token);
        this.loadFlights();
      },
      error: () => alert('Invalid credentials')
    });
  }

  loadFlights() {
    this.http.get<any[]>('http://localhost:3000/api/flights').subscribe({
      next: (data) => this.flights = data,
      error: () => alert('Failed to load flights')
    });
  }

  addFlight() {
    if (!this.token) return;
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.token}`);
    this.http.post('http://localhost:3000/api/flights', this.newFlight, { headers }).subscribe({
      next: () => {
        this.loadFlights();
        this.newFlight = { planeid: '', planename: '', source: '', destination: '', price: '', startTime: '', arrivalTime: '', totalTime: '' };
      },
      error: () => alert('Failed to add flight')
    });
  }

  editFlight(flight: any) {
    this.editingFlightId = flight.planeid;
    this.newFlight = { ...flight };
  }

  updateFlight() {
    if (!this.token || !this.editingFlightId) return;
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.token}`);
    this.http.put(`http://localhost:3000/api/flights/${this.editingFlightId}`, this.newFlight, { headers }).subscribe({
      next: () => {
        this.loadFlights();
        this.cancelEdit();
      },
      error: () => alert('Failed to update flight')
    });
  }

  deleteFlight(id: string) {
    if (!this.token) return;
    const headers = new HttpHeaders().set('Authorization', `Bearer ${this.token}`);
    this.http.delete(`http://localhost:3000/api/flights/${id}`, { headers }).subscribe({
      next: () => this.loadFlights(),
      error: () => alert('Failed to delete flight')
    });
  }

  cancelEdit() {
    this.editingFlightId = null;
    this.newFlight = { planeid: '', planename: '', source: '', destination: '', price: '', startTime: '', arrivalTime: '', totalTime: '' };
  }
  logout() {
    localStorage.removeItem('token'); // remove stored JWT
    this.router.navigate(['/login']); // redirect to login page
  }
}
