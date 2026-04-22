import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Particulier } from '../Entities/Particulier.Entities';
import { CrudService } from '../service/crud.service';

@Component({
  selector: 'app-dashbord-particulier',
  templateUrl: './dashbord-particulier.component.html',
  styleUrls: ['./dashbord-particulier.component.css']
})
export class DashbordParticulierComponent {
  particulierForm!: FormGroup;
  previewData: any[] = [];
  userDetailsParticulier: any;
  isEditing = false;
  readonly placeholders = {
    avatar: '/assets/img/slider/avatar.jpg'
  };

  constructor(
    private fb: FormBuilder,
    private service: CrudService,
    private router: Router
  ) {
    this.userDetailsParticulier = this.service.userDetailsParticulier() ?? {};
  }

  ngOnInit(): void {
    this.particulierForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      pwd: ['', [Validators.required, Validators.minLength(3)]],
      telephone: ['', Validators.required],
      adresse: ['']
    });

    if (this.userDetailsParticulier) {
      this.particulierForm.patchValue({
        nom: this.userDetailsParticulier.nom,
        prenom: this.userDetailsParticulier.prenom,
        email: this.userDetailsParticulier.email,
        telephone: this.userDetailsParticulier.telephone,
        adresse: this.userDetailsParticulier.adresse
      });
    }
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;

    if (!this.isEditing) {
      this.particulierForm.patchValue({
        nom: this.userDetailsParticulier?.nom ?? '',
        prenom: this.userDetailsParticulier?.prenom ?? '',
        email: this.userDetailsParticulier?.email ?? '',
        pwd: '',
        telephone: this.userDetailsParticulier?.telephone ?? '',
        adresse: this.userDetailsParticulier?.adresse ?? ''
      });
    }
  }

  updateProfile() {
    if (this.particulierForm.invalid) {
      Swal.fire({
        icon: 'error',
        title: 'Formulaire invalide',
        text: 'Veuillez remplir tous les champs obligatoires'
      });
      return;
    }

    const v = this.particulierForm.value;
    const id = this.userDetailsParticulier?.id;

    const data: Particulier = {
      nom: v.nom,
      prenom: v.prenom,
      email: v.email,
      pwd: v.pwd,
      telephone: v.telephone,
      adresse: v.adresse
    };

    this.service.updateParticulier(id, data).subscribe({
      next: (res: any) => {
        this.userDetailsParticulier = res?.user || { ...this.userDetailsParticulier, ...data };

        Swal.fire({
          icon: 'success',
          title: 'Profil mis à jour',
          text: 'Vos modifications ont été enregistrées',
          timer: 2000,
          showConfirmButton: false,
          timerProgressBar: true,
          didClose: () => {
            this.router.navigate(['/interfaceparticulier']).then(() => window.location.reload());
          }
        });
      },
      error: (err) => {
        if (err.status === 409) {
          Swal.fire({
            icon: 'warning',
            title: 'Email déjà utilisé',
            text: 'Veuillez utiliser un autre email'
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Erreur serveur',
            text: 'Une erreur est survenue'
          });
        }
      }
    });
  }

  initials(): string {
    const nom = this.userDetailsParticulier?.nom?.trim?.() || '';
    const prenom = this.userDetailsParticulier?.prenom?.trim?.() || '';
    return `${nom.charAt(0)}${prenom.charAt(0)}`.toUpperCase() || 'P';
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/']).then(() => {
      window.location.reload();
    });
  }
}
