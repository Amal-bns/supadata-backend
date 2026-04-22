import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent implements OnInit {

  id: any;
  newPassword: string = '';
  confirmPassword: string = '';

  constructor(
    private route: ActivatedRoute, 
    private http: HttpClient, 
    private router: Router) { }

  ngOnInit(): void {
    // Njibou el ID mel URL
    this.id = this.route.snapshot.queryParamMap.get('id');
  }

  updatePassword() {
    if (this.newPassword !== this.confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Les mots de passe ne sont pas identiques !'
      });
      return;
    }

    // Appel lel API jdid li nzydouh fel Backend
    this.http.put(`http://localhost:8081/api/employer/update-first-password/${this.id}`, this.newPassword)
      .subscribe({
        next: (res) => {
          Swal.fire({
            icon: 'success',
            title: 'Succès',
            text: 'Mot de passe mis à jour ! Connectez-vous à nouveau.',
            confirmButtonText: 'Se connecter'
          }).then(() => {
            this.router.navigate(['/login-employer']); // Nraj3ouh ylogi tawa bel password jdid
          });
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: 'Une erreur est survenue lors de la mise à jour.'
          });
        }
      });
  }
}
