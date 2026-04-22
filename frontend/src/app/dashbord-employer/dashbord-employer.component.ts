import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CrudService } from '../service/crud.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-dashbord-employer',
  templateUrl: './dashbord-employer.component.html',
  styleUrls: ['./dashbord-employer.component.css']
})
export class DashbordEmployerComponent {
   private readonly uploadsBaseUrl = 'http://localhost:8081/api/uploads/';
   employerForm!:  FormGroup;
   passwordForm!: FormGroup;
   previewData: any[] = [];
   userDetailsEmployer: any;
   currentView: 'profile' | 'password' = 'profile'; // Pour basculer entre les vues

  // Fichiers pour les images
  profilepictureFile: File | null = null;
  companylogoFile: File | null = null;
  coverphotoFile: File | null = null;
 isEditing = false; // Par défaut, on n'est pas en mode édition
readonly placeholders = {
    cover: '/assets/img/placeholders/cover.svg',
    avatar: '/assets/img/slider/avatar.jpg',
    logo: '/assets/img/logo/logos.png'
  };
  constructor(
    private fb: FormBuilder, 
    private service: CrudService ,
    private router: Router
            ) { 
   this.userDetailsEmployer = this.service.userDetailsEmployer() ?? {};
  }
toggleEdit() {
  this.isEditing = !this.isEditing;
}
  ngOnInit(): void {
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
      pwd: ['', [Validators.required, Validators.minLength(3)]],
      telephone:  ['', Validators.required],
      urlcompany: [''],
      adresse:[''],
      color:  [''],
      police: [''],
      fbLink: [''],
      linkedinLink: [''],
      githubLink: ['']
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
      telephone: this.userDetailsEmployer.telephone,
      // (Ne patchez pas le mot de passe pour qu'il soit obligé d'en taper un nouveau)
    });
  }
  }

  loadLatestEmployerData(): void {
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
          githubLink: employer.githublink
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
      if (type === 'profilepicture') this.profilepictureFile = file;
      if (type === 'companylogo') this.companylogoFile = file;
      if (type === 'coverphoto') this.coverphotoFile = file;
    }
  }

  updateProfile() {
     // Empêcher le reload de la page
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
       const id = this.userDetailsEmployer?.id; // Assuming 'id' exists in userDetailsEmployer
   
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
  //pour la card
  // Styles dynamic (Primary color + Font)
  cardCssVars(userDetailsEmployer: any): Record<string, string> {
    const color = userDetailsEmployer?.primaryColor || userDetailsEmployer?.themeColor || userDetailsEmployer?.color || userDetailsEmployer?.couleur || '#5b8cff';
    const font = userDetailsEmployer?.fontFamily || userDetailsEmployer?.font || 'system-ui, sans-serif';
    return {
      '--card-primary': color.startsWith('#') ? color : '#5b8cff',
      '--card-font': font
    };
  }

  // Path mta3 el tsawer (Employer/Entreprise/Particulier)
  getUploadUrl(value: any, fallback: string): string {
    if (!value || typeof value !== 'string') return fallback;
    if (/^https?:\/\//i.test(value)) return value;
    return `${this.uploadsBaseUrl}${value}`;
  }

  // Khidmet el links (http/https)
  formatUrl(value: any): string | null {
    if (!value) return null;
    let v = value.trim();
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    return v;
  }

  // Fix ken taswira t'atach (Fallback)
  onImgError(event: any, fallback: string): void {
    event.target.src = fallback;
  }
    logout(){
    console.log("logout");
    localStorage.clear()
    this.router.navigate(['/']).then(() => {
      window.location.reload()
    })
    
  } 
}
