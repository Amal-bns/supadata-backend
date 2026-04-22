import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { REntreprise } from '../Entities/REntreprise.Entities';
import { CrudService } from '../service/crud.service';

@Component({
  selector: 'app-register-entreprise',
  templateUrl: './register-entreprise.component.html',
  styleUrls: ['./register-entreprise.component.css']
})
export class RegisterEntrepriseComponent {
   entrepriseForm!: FormGroup;
 
   profilepictureFile: File | null = null;
   companylogoFile: File | null = null;
   coverphotoFile: File | null = null;
 
   currentStep = 1;
 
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
 
   private validateStep1(): boolean {
     const step1Controls = [
       'nom',
       'jobtitle',
       'departement',
       'companyname',
       'email',
       'pwd',
       'telephone'
     ];
 
     step1Controls.forEach((name) => {
       this.entrepriseForm.get(name)?.markAsTouched();
       this.entrepriseForm.get(name)?.updateValueAndValidity({ onlySelf: true });
     });
 
     return step1Controls.every((name) => this.entrepriseForm.get(name)?.valid);
   }
 
   goToStep(step: number) {
     if (step === 1) {
       this.currentStep = 1;
       return;
     }
 
     if (step === 2) {
       if (!this.entrepriseForm) return;
 
       if (!this.validateStep1()) {
         Swal.fire({
           icon: 'error',
           title: 'Step 1 invalide',
           text: 'Veuillez remplir les champs obligatoires avant de passer au Step 2.'
         });
         return;
       }
 
       this.currentStep = 2;
     }
   }
 
   nextStep() {
     this.goToStep(2);
   }
 
   prevStep() {
     this.currentStep = 1;
   }
 
   onFileSelected(event: any, type: string) {
     const file = event.target.files[0];
     if (!file) return;
 
     if (type === 'profilepicture') this.profilepictureFile = file;
     if (type === 'companylogo') this.companylogoFile = file;
     if (type === 'coverphoto') this.coverphotoFile = file;
   }
 
   addNewEntreprise(event?: Event) {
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
             this.router.navigate(['/login-entreprise']).then(()=>{window.location.reload()}); // Navigation sûre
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
