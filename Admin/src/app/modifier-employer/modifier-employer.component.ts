import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Employer } from '../Entities/Employer.Entities';
import { CrudService } from '../service/crud.service';


@Component({
  selector: 'app-modifier-employer',
  templateUrl: './modifier-employer.component.html',
  styleUrls: ['./modifier-employer.component.css']
})
export class ModifierEmployerComponent {
  private readonly uploadsBaseUrl = 'http://localhost:8081/api/uploads/';
  id: number;
   employerForm!:  FormGroup;
   passwordForm!: FormGroup;
   previewData: any[] = [];
   userDetailsEmployer: any;
   currentView: 'profile' | 'password' = 'profile'; // Pour basculer entre les vues

  // Fichiers pour les images
  profilepictureFile: File | null = null;
  companylogoFile: File | null = null;
  coverphotoFile: File | null = null;
 
readonly placeholders = {
    cover: '/assets/img/placeholders/cover.svg',
    avatar: '/assets/img/slider/avatar.jpg',
    logo: '/assets/img/logo/logos.png'
  };
 constructor(
    private fb: FormBuilder, 
    private service: CrudService ,
    private router: Router,
    private route: ActivatedRoute
            ) { 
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
      fblink: [''],
      linkedinlink: [''],
      githublink: ['']
    });
    this.id = this.route.snapshot.params['id'];
    this.loadLatestEmployerData();
  }

  loadLatestEmployerData(): void {
    if (!this.id) return;

    this.service.findEmployerById(this.id).subscribe({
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
          fblink: employer.fblink,
          linkedinlink: employer.linkedinlink,
          githublink: employer.githublink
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

  updateEmployer() {
     // Empêcher le reload de la page
     
  
   
       const v = this.employerForm.value;
       const id = this.id;
    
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
         fblink: v.fblink,
         linkedinlink: v.linkedinlink,
         githublink: v.githublink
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
               this.router.navigate(['/home']);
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
}
