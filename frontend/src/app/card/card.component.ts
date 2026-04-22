import { Component } from '@angular/core';
import { CrudService } from '../service/crud.service';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.css']
})
export class CardComponent {
  private readonly uploadsBaseUrl = 'http://localhost:8081/api/uploads/';
  u: any;

  qrData:string=''

  userType: string = '';
  backRoute: string = '/';
  readonly placeholders = {
    cover: '/assets/img/placeholders/cover.svg',
    avatar: '/assets/img/slider/avatar.jpg',
    logo: '/assets/img/logo/logos.png'
  };

  constructor(private service: CrudService) {
    // Te3rf chkoun el connectée
    const emp = this.service.userDetailsEmployer();
    const ent = this.service.userDetailsEntreprise();
    const part = this.service.userDetailsParticulier();

  

    if (emp) {
      this.u = emp;
      this.userType = 'employer';
      this.backRoute = '/interfaceemployer';
    } else if (ent) {
      this.u = ent;
      this.userType = 'entreprise';
      this.backRoute = '/fichiercsv';
    } else if (part) {
      this.u = part;
      this.userType = 'particulier';
      this.backRoute = '/interfaceparticulier';
    }
       this.qrData = `
Nom: ${this.u.nom}
Prénom: ${this.u.prenom}
Job title: ${this.u.jobtitle}
Email: ${this.u.email}
Téléphone: ${this.u.telephone}
Adresse: ${this.u.adresse}
Departement: ${this.u.departement}
Company: ${this.u.companyname}
Facebook: ${this.u.fblink}
LinkedIn: ${this.u.linkedinlink}
GitHub: ${this.u.githublink}
Url: ${this.u.urlcompany}
profile: ${this.u.profilepicture}
cover: ${this.u.coverphoto}
logo: ${this.u.companylogo}
police: ${this.u.police}
color: ${this.u.color}
        `;
  }

  // Styles dynamic (Primary color + Font)
  cardCssVars(u: any): Record<string, string> {
    const color = u?.primaryColor || u?.themeColor || u?.color || u?.couleur || '#5b8cff';
    const font = u?.fontFamily || u?.font || 'system-ui, sans-serif';
    return {
      '--card-primary': color.startsWith('#') ? color : '#5b8cff',
      '--card-font': font
    };
  }

 // Path mta3 el tsawer (Employer/Entreprise/Particulier)
getUploadUrl(value: any, fallback: string): string {
    // 1. Check ken el value fergha wala msh string
    if (!value || typeof value !== 'string') return fallback;

    // 2. Ken el value deja URL kamla (http...), raja3ha kima hiya
    if (/^https?:\/\//i.test(value)) return value;

    // 3. Kenha path relative (ex: "entreprise/abc.png"), zidha el base URL toul
    // Matesta3melsh .pop() khater 7ajetna bel folder "entreprise/"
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

 
}
