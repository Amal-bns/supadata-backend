import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CrudService } from '../service/crud.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-edit-card',
  templateUrl: './edit-card.component.html',
  styleUrls: ['./edit-card.component.css']
})
export class EditCardComponent implements OnInit {
   private readonly uploadsBaseUrl = 'http://localhost:8081/api/uploads/';
   entrepriseForm!: FormGroup;
   userDetailsEntreprise: any;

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
    private service: CrudService,
    private router: Router,
    private route: ActivatedRoute
  ) { 
    this.userDetailsEntreprise = this.service.userDetailsEntreprise() ?? {};
  }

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

    this.loadLatestEntrepriseData();
    
    if (this.userDetailsEntreprise) {
      this.entrepriseForm.patchValue({
        nom: this.userDetailsEntreprise.nom,
        email: this.userDetailsEntreprise.email,
        companyname: this.userDetailsEntreprise.companyname,
        jobtitle: this.userDetailsEntreprise.jobtitle,
        departement: this.userDetailsEntreprise.departement,
        telephone: this.userDetailsEntreprise.telephone,
        adresse: this.userDetailsEntreprise.adresse,
        urlcompany: this.userDetailsEntreprise.urlcompany,
        color: this.userDetailsEntreprise.color,
        police: this.userDetailsEntreprise.police,
        fbLink: this.userDetailsEntreprise.fblink,
        linkedinLink: this.userDetailsEntreprise.linkedinlink,
        githubLink: this.userDetailsEntreprise.githublink
      });
    }
  }

  loadLatestEntrepriseData(): void {
    const id = this.userDetailsEntreprise?.id;
    if (!id) return;

    this.service.findRentrepriseById(id).subscribe({
      next: (entreprise) => {
        this.userDetailsEntreprise = entreprise;
        this.entrepriseForm.patchValue({
          nom: entreprise.nom,
          email: entreprise.email,
          companyname: entreprise.companyname,
          jobtitle: entreprise.jobtitle,
          departement: entreprise.departement,
          telephone: entreprise.telephone,
          adresse: entreprise.adresse,
          urlcompany: entreprise.urlcompany,
          color: entreprise.color,
          police: entreprise.police,
          fbLink: entreprise.fblink,
          linkedinLink: entreprise.linkedinlink,
          githubLink: entreprise.githublink
        });
      },
      error: (err) => {
        console.error('Erreur lors du chargement du profil entreprise:', err);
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

  updateProfile(event?: Event) {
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
    const id = this.userDetailsEntreprise?.id; 
    
    const data = {
      nom: v.nom,
      email: v.email,
      pwd: v.pwd,
      companyname: v.companyname,
      jobtitle: v.jobtitle,
      departement: v.departement,
      telephone: v.telephone,
      urlcompany: v.urlcompany,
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
    
    this.service.updateRentreprise(id, formData).subscribe({
      next: () => {
        this.loadLatestEntrepriseData();
        Swal.fire({
          icon: 'success',
          title: 'Profil mis à jour 🎉',
          text: 'Vos modifications ont été enregistrées',
          timer: 2000,
          showConfirmButton: false,
          timerProgressBar: true,
          didClose: () => {
            this.router.navigate(['/fichiercsv']);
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

  cardCssVars(userDetails: any): Record<string, string> {
    const color = userDetails?.primaryColor || userDetails?.themeColor || userDetails?.color || userDetails?.couleur || '#5b8cff';
    const font = userDetails?.fontFamily || userDetails?.font || 'system-ui, sans-serif';
    return {
      '--card-primary': color.startsWith('#') ? color : '#5b8cff',
      '--card-font': font
    };
  }

  getUploadUrl(value: any, fallback: string): string {
    if (!value || typeof value !== 'string') return fallback;
    if (/^https?:\/\//i.test(value)) return value;
    return `${this.uploadsBaseUrl}${value}`;
  }

  formatUrl(value: any): string | null {
    if (!value) return null;
    let v = value.trim();
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    return v;
  }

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
