import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { CrudService } from '../service/crud.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { REntreprise } from '../Entities/REntreprise.Entities';


@Component({
  selector: 'app-ajouter-rentreprise',
  templateUrl: './ajouter-rentreprise.component.html',
  styleUrls: ['./ajouter-rentreprise.component.css']
})
export class AjouterRentrepriseComponent {
 entrepriseForm!: FormGroup;
 
   profilepictureFile: File | null = null;
   companylogoFile: File | null = null;
   coverphotoFile: File | null = null;
 
  
   constructor(
     private fb: FormBuilder,
     private service: CrudService,
     private router: Router
   ) {}
 
   ngOnInit(): void {
     this.entrepriseForm = this.fb.group({
       profilepicture: [''],     
       companylogo: [''],    
       coverphoto: [''],   
       nom: ['', Validators.required],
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
   }
 
    
   onFileSelected(event: any, type: string) {
     const file = event.target.files[0];
     if (!file) return;
 
     if (type === 'profilepicture') this.profilepictureFile = file;
     if (type === 'companylogo') this.companylogoFile = file;
     if (type === 'coverphoto') this.coverphotoFile = file;
   }
 
   addNewEntreprise(event?: Event) {
    // AJOUTE CECI POUR DEBUGGER
  if (this.entrepriseForm.invalid) {
    Object.keys(this.entrepriseForm.controls).forEach(key => {
      const controlErrors = this.entrepriseForm.get(key)?.errors;
      if (controlErrors != null) {
        console.log('Champ invalide :', key, controlErrors);
      }
    });

    Swal.fire({
      icon: 'error',
      title: 'Formulaire invalide',
      text: 'Veuillez remplir tous les champs obligatoires'
    });
    return;
  }
     // Empêcher le reload de la page
     if (event) {
       event.preventDefault();
       event.stopPropagation();
     }
 
     if (this.entrepriseForm.invalid) {
       Swal.fire({
         icon: 'error',
         title: 'Formulaire invalide',
         text: 'Veuillez remplir tous les champs obligatoires'
       });
       return;
     }
 
     const v = this.entrepriseForm.value;
 
     const data = {
       nom: v.nom,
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
 
     this.service.addRentreprise(formData).subscribe({

       next: () => {
         Swal.fire({
           icon: 'success',
           title: 'Inscription réussie 🎉',
           text: 'Vous serez redirigé vers le login',
           timer: 2000,
           showConfirmButton: false,
           timerProgressBar: true,
           didClose: () => {
             this.router.navigate(['/home']).then(()=>{window.location.reload()}); // Navigation sûre
           }
         });
       },
       error: (err: any) => {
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

