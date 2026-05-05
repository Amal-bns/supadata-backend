import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { CrudService } from '../service/crud.service';
import { Employer } from '../Entities/Employer.Entities';

@Component({
  selector: 'app-ajouter-employer',
  templateUrl: './ajouter-employer.component.html',
  styleUrls: ['./ajouter-employer.component.css']
})
export class AjouterEmployerComponent {

 employerForm!: FormGroup;
  profilepictureFile: File | null = null;
  companylogoFile: File | null = null;
  coverphotoFile: File | null = null;
  profilepicturePreview: string | null = null;
  companylogoPreview: string | null = null;
  coverphotoPreview: string | null = null;
 

  constructor(
    private fb: FormBuilder,
    private service: CrudService,
    private router: Router
  ) {}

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
  }

 
  onFileSelected(event: Event, type: string) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (type === 'profilepicture') {
      this.revokePreview(this.profilepicturePreview);
      this.profilepictureFile = file;
      this.profilepicturePreview = URL.createObjectURL(file);
    }

    if (type === 'companylogo') {
      this.revokePreview(this.companylogoPreview);
      this.companylogoFile = file;
      this.companylogoPreview = URL.createObjectURL(file);
    }

    if (type === 'coverphoto') {
      this.revokePreview(this.coverphotoPreview);
      this.coverphotoFile = file;
      this.coverphotoPreview = URL.createObjectURL(file);
    }
  }

  ngOnDestroy(): void {
    this.revokePreview(this.profilepicturePreview);
    this.revokePreview(this.companylogoPreview);
    this.revokePreview(this.coverphotoPreview);
  }

  private revokePreview(url: string | null): void {
    if (url) {
      URL.revokeObjectURL(url);
    }
  }

  addNewEmployer(event?: Event) {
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

    this.service.addEmployer(formData).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Inscription réussie 🎉',
          text: 'Votre compte a été créé avec succès',
          timer: 2000,
          showConfirmButton: false,
          timerProgressBar: true,
          didClose: () => {
            this.router.navigate(['/home']).then(()=>{window.location.reload()}); // Navigation sûre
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
