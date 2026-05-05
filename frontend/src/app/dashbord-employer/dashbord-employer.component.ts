import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { CrudService } from '../service/crud.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { ProfileUiService } from '../service/profile-ui.service';

@Component({
  selector: 'app-dashbord-employer',
  templateUrl: './dashbord-employer.component.html',
  styleUrls: ['./dashbord-employer.component.css']
})
export class DashbordEmployerComponent {
  employerForm!: FormGroup;
  userDetailsEmployer: any;
  profilepictureFile: File | null = null;
  companylogoFile: File | null = null;
  coverphotoFile: File | null = null;
  isEditing = false;
  isSidebarOpen = false;
  isProfileMenuOpen = false;
  isSavingVisibility = false;
  readonly placeholders = {
    cover: '/assets/img/placeholders/cover.svg',
    avatar: '/assets/img/slider/avatar.jpg',
    logo: '/assets/img/logo/logos.png'
  };

  constructor(
    private fb: FormBuilder,
    private service: CrudService,
    private router: Router,
    private profileUi: ProfileUiService
  ) {
    this.userDetailsEmployer = this.service.userDetailsEmployer() ?? {};
  }

  // Bascule entre la vue dashboard et le formulaire d'edition.
  toggleEdit() {
    this.isEditing = !this.isEditing;
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  // Remplace le dropdown Bootstrap par un toggle Angular fiable.
  toggleProfileMenu(): void {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  closeProfileMenu(): void {
    this.isProfileMenuOpen = false;
  }

  // Referme le menu quand l'utilisateur clique ailleurs dans la page.
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.topbar__actions .dropdown')) {
      this.closeProfileMenu();
    }
  }

  ngOnInit(): void {
    // Le formulaire garde les infos modifiables de l'employe connecte.
    this.employerForm = this.fb.group({
      profilepicture: [''],
      companylogo: [''],
      coverphoto: [''],
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      jobtitle: ['', Validators.required],
      departement: ['', Validators.required],
      companyname: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      pwd: ['', [Validators.minLength(3)]],
      telephone: ['', Validators.required],
      urlcompany: [''],
      adresse: [''],
      color: [''],
      police: [''],
      fbLink: [''],
      linkedinLink: [''],
      githubLink: [''],
      isPublic: [false]
    });
    this.loadLatestEmployerData();
    if (this.userDetailsEmployer) {
      this.employerForm.patchValue({
        nom: this.userDetailsEmployer.nom,
        prenom: this.userDetailsEmployer.prenom,
        email: this.userDetailsEmployer.email,
        companyname: this.userDetailsEmployer.companyname,
        jobtitle: this.userDetailsEmployer.jobtitle,
        departement: this.userDetailsEmployer.departement,
        telephone: this.userDetailsEmployer.telephone
      });
    }
  }

  loadLatestEmployerData(): void {
    // Recharge les donnees serveur pour garder l'aperçu et le formulaire synchronises.
    const id = this.userDetailsEmployer?.id;
    if (!id) return;

    this.service.findEmployerById(id).subscribe({
      next: (employer) => {
        this.userDetailsEmployer = employer;
        this.employerForm.patchValue({
          nom: employer.nom,
          prenom: employer.prenom,
          email: employer.email,
          companyname: employer.companyname,
          jobtitle: employer.jobtitle,
          departement: employer.departement,
          telephone: employer.telephone,
          adresse: employer.adresse,
          color: employer.color,
          police: employer.police,
          fbLink: employer.fblink,
          linkedinLink: employer.linkedinlink,
          githubLink: employer.githublink,
          isPublic: !!employer.isPublic
        });
      },
      error: (err) => {
        console.error('Erreur lors du chargement du profil employeur:', err);
      }
    });
  }

  onFileSelected(event: any, type: string) {
    const file = event.target.files[0];
    if (file) {
      // On conserve chaque fichier separement pour n'envoyer que ceux modifies.
      if (type === 'profilepicture') this.profilepictureFile = file;
      if (type === 'companylogo') this.companylogoFile = file;
      if (type === 'coverphoto') this.coverphotoFile = file;
    }
  }

  // Sauvegarde uniquement la visibilite publique via le menu profil.
  onVisibilityChange(event: Event): void {
    const id = this.userDetailsEmployer?.id;
    const isPublic = !!(event.target as HTMLInputElement | null)?.checked;

    if (!id) {
      return;
    }

    this.employerForm.patchValue({ isPublic }, { emitEvent: false });
    this.isSavingVisibility = true;
    this.service.updateEmployerVisibility(id, isPublic).subscribe({
      next: (updatedEmployer) => {
        this.userDetailsEmployer = {
          ...this.userDetailsEmployer,
          ...updatedEmployer
        };
        this.employerForm.patchValue({ isPublic: !!updatedEmployer?.isPublic }, { emitEvent: false });
        this.isSavingVisibility = false;
      },
      error: () => {
        this.employerForm.patchValue({ isPublic: !isPublic }, { emitEvent: false });
        this.isSavingVisibility = false;
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Impossible de mettre a jour la visibilite du profil'
        });
      }
    });
  }

  updateProfile() {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (this.employerForm.invalid) {
      Swal.fire({
        icon: 'error',
        title: 'Formulaire invalide',
        text: 'Veuillez remplir tous les champs obligatoires'
      });
      return;
    }

    const v = this.employerForm.value;
    const id = this.userDetailsEmployer?.id;

    // Le backend attend un JSON "data" dans le multipart et les fichiers a part.
    const data = {
      nom: v.nom,
      prenom: v.prenom,
      email: v.email,
      pwd: v.pwd,
      companyname: v.companyname,
      jobtitle: v.jobtitle,
      departement: v.departement,
      telephone: v.telephone,
      adresse: v.adresse,
      color: v.color,
      police: v.police,
      fbLink: v.fbLink,
      linkedinLink: v.linkedinLink,
      githubLink: v.githubLink
    };

    const formData = new FormData();
    formData.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));

    if (this.profilepictureFile) formData.append('profilepicture', this.profilepictureFile);
    if (this.companylogoFile) formData.append('companylogo', this.companylogoFile);
    if (this.coverphotoFile) formData.append('coverphoto', this.coverphotoFile);

    this.service.updateEmployer(id, formData).subscribe({
      next: () => {
        this.loadLatestEmployerData();
        Swal.fire({
          icon: 'success',
          title: 'Profil mis à jour 🎉',
          text: 'Vos modifications ont été enregistrées',
          timer: 2000,
          showConfirmButton: false,
          timerProgressBar: true,
          didClose: () => {
            this.router.navigate(['/interfaceemployer']);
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

  // Injecte la couleur et la police choisies dans l'aperçu de la carte.
  cardCssVars(userDetailsEmployer: any): Record<string, string> {
    const color = userDetailsEmployer?.primaryColor || userDetailsEmployer?.themeColor || userDetailsEmployer?.color || userDetailsEmployer?.couleur || '#5b8cff';
    const font = userDetailsEmployer?.fontFamily || userDetailsEmployer?.font || 'system-ui, sans-serif';
    return {
      '--card-primary': color.startsWith('#') ? color : '#5b8cff',
      '--card-font': font
    };
  }

  getUploadUrl(value: any, fallback: string): string {
    return this.profileUi.getUploadUrl(value, fallback);
  }

  formatUrl(value: any): string | null {
    return this.profileUi.formatUrl(value);
  }

  onImgError(event: any, fallback: string): void {
    this.profileUi.onImgError(event, fallback);
  }

  logout() {
    localStorage.clear();
    this.closeSidebar();
    this.closeProfileMenu();
    this.router.navigate(['/']).then(() => {
      window.location.reload();
    });
  }
}
