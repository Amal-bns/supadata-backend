import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Particulier } from '../Entities/Particulier.Entities';
import { CrudService } from '../service/crud.service';

@Component({
  selector: 'app-dashbord-particulier',
  templateUrl: './dashbord-particulier.component.html',
  styleUrls: ['./dashbord-particulier.component.css']
})
export class DashbordParticulierComponent implements OnInit {
  particulierForm!: FormGroup;
  userDetailsParticulier: any;
  isEditing = false;
  isSidebarOpen = false;
  isProfileMenuOpen = false;
  isSavingVisibility = false;
  readonly placeholders = {
    avatar: '/assets/img/slider/avatar.jpg'
  };

  constructor(
    private fb: FormBuilder,
    private service: CrudService,
    private router: Router
  ) {
    // Récupération initiale des données stockées
    this.userDetailsParticulier = this.service.userDetailsParticulier() ?? {};
  }

  ngOnInit(): void {
    // 1. Initialisation du formulaire avec les validateurs stricts
    this.particulierForm = this.fb.group({
      nom: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")
      ]),
      prenom: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")
      ]),
      email: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Z0-9._%+-]+@gmail\\.com$')
      ]),
      pwd: new FormControl('', [
        Validators.minLength(3),
        Validators.pattern('^[a-zA-Z0-9]+$')
      ]),
      telephone: new FormControl('', [
        Validators.required,
        Validators.pattern('^[0-9]+$')
      ]),
      adresse: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Z0-9À-ÿ\\s,.-]+$')
      ]),
      isPublic: new FormControl(false)
    });

    // 2. Charger les données fraîches depuis le backend dès le début
    this.loadLatestParticulierData();
  }

  // --- Getters pour le template HTML ---
  get nom() { return this.particulierForm.get('nom'); }
  get prenom() { return this.particulierForm.get('prenom'); }
  get email() { return this.particulierForm.get('email'); }
  get pwd() { return this.particulierForm.get('pwd'); }
  get telephone() { return this.particulierForm.get('telephone'); }
  get adresse() { return this.particulierForm.get('adresse'); }
  get isPublic() { return this.particulierForm.get('isPublic'); }

  getErrorMessage(control: any, fieldName: string): string {
    if (control?.hasError('required')) return `Le champ ${fieldName} est obligatoire`;
    if (control?.hasError('minlength')) return `Minimum ${control.errors.minlength.requiredLength} caractères`;
    if (control?.hasError('pattern')) {
      if (fieldName === 'email') return 'L\'email doit être un @gmail.com';
      if (fieldName === 'telephone') return 'Uniquement des chiffres';
      return 'Format invalide';
    }
    return '';
  }

  // --- Logique de chargement et patch ---
  patchParticulierForm(particulier: any): void {
    if (!particulier) return;
    this.particulierForm.patchValue({
      nom: particulier.nom ?? '',
      prenom: particulier.prenom ?? '',
      email: particulier.email ?? '',
      pwd: '', // On ne patch jamais le mot de passe pour la sécurité
      telephone: particulier.telephone ?? '',
      adresse: particulier.adresse ?? '',
      isPublic: !!particulier.isPublic
    });
  }

  loadLatestParticulierData(): void {
    const id = this.userDetailsParticulier?.id;
    if (!id) return;

    this.service.findParticulierById(id).subscribe({
      next: (particulier) => {
        this.userDetailsParticulier = particulier;
        this.patchParticulierForm(particulier);
      },
      error: (err) => console.error('Erreur lors du chargement du profil:', err)
    });
  }

  // --- Actions UI ---
  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      // Si on annule, on remet les dernières données connues
      this.patchParticulierForm(this.userDetailsParticulier);
    }
  }

  toggleSidebar() { this.isSidebarOpen = !this.isSidebarOpen; }
  closeSidebar() { this.isSidebarOpen = false; }
  toggleProfileMenu() { this.isProfileMenuOpen = !this.isProfileMenuOpen; }
  closeProfileMenu() { this.isProfileMenuOpen = false; }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.topbar__actions .dropdown')) {
      this.closeProfileMenu();
    }
  }

  // --- Logique de modification (La partie corrigée) ---

  onVisibilityChange(event: Event): void {
    const id = this.userDetailsParticulier?.id;
    const isPublic = !!(event.target as HTMLInputElement | null)?.checked;

    if (!id) return;

    this.isSavingVisibility = true;
    this.service.updateParticulierVisibility(id, isPublic).subscribe({
      next: (updatedUser) => {
        this.userDetailsParticulier.isPublic = updatedUser.isPublic;
        this.isSavingVisibility = false;
      },
      error: () => {
        this.isSavingVisibility = false;
        this.isPublic?.setValue(!isPublic); // On remet l'ancienne valeur en cas d'échec
        Swal.fire({ icon: 'error', title: 'Erreur', text: 'Impossible de changer la visibilité' });
      }
    });
  }

  updateProfile() {
    if (this.particulierForm.invalid) {
      let errorMessages: string[] = [];
      Object.keys(this.particulierForm.controls).forEach(key => {
        const control = this.particulierForm.get(key);
        if (control?.invalid && key !== 'pwd') { // On ignore pwd s'il est vide lors du check
           errorMessages.push(this.getErrorMessage(control, key));
        }
      });
      if (errorMessages.length > 0) {
        Swal.fire({ icon: 'error', title: 'Champs invalides', html: errorMessages.join('<br>') });
        return;
      }
    }

    const data = this.particulierForm.value;
    const id = this.userDetailsParticulier?.id;

    // Construction de l'objet via le constructeur (comme dans l'Admin)
    // IMPORTANT: On passe bien l'ID en premier paramètre
    const particulierUpdate = new Particulier(
      id,
      data.nom,
      data.prenom,
      data.email,
      data.pwd || this.userDetailsParticulier.pwd, // On garde l'ancien mdp si le champ est vide
      data.telephone,
      data.adresse,
      data.isPublic
    );

    this.service.updateParticulier(id, particulierUpdate).subscribe({
      next: (res: any) => {
        // On fusionne les résultats
        this.userDetailsParticulier = { ...this.userDetailsParticulier, ...data };

        Swal.fire({
          icon: 'success',
          title: 'Profil mis à jour 🎉',
          text: 'Vos modifications ont été enregistrées avec succès',
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          this.isEditing = false;
          // Optionnel: Recharger les données pour être sûr
          this.loadLatestParticulierData();
        });
      },
      error: (err) => {
        const msg = err.status === 409 ? 'Email déjà utilisé' : 'Erreur lors de la modification';
        Swal.fire({ icon: 'error', title: 'Erreur', text: msg });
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
    this.closeSidebar();
    this.closeProfileMenu();
    this.router.navigate(['/']).then(() => window.location.reload());
  }
}