import { Component } from '@angular/core';
import { CrudService } from '../service/crud.service';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ProfileUiService } from '../service/profile-ui.service';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.css']
})
export class CardComponent {
  private copyFeedbackTimer?: ReturnType<typeof setTimeout>;

  u: any;// User data, can be employer, entreprise, or particulier based on context

  qrData = '';
  userType = ''; // 'employer', 'entreprise', 'particulier' or '' if not determined
  backRoute = '/'; // Default back route, can be overridden based on user type or public view
  isPublicView = false; // Indicates if the card is being viewed in a public context (via share link) or by the owner
  copyLinkLabel = 'Copier le lien'; 
  visitorEmail = '';
  contactEmailSending = false; // Indicates if the contact email is currently being sent to prevent multiple submissions
  contactEmailSuccess = '';// Message to show on successful email sending
  contactEmailError = '';
  readonly placeholders = {
    cover: '/assets/img/placeholders/cover.svg',
    avatar: '/assets/img/slider/avatar.jpg',
    logo: '/assets/img/logo/logos.png'
  };

  constructor(
    private service: CrudService,
    private meta: Meta,// Service pour gérer les balises meta dynamiquement
    private route: ActivatedRoute,// Service pour accéder aux paramètres de la route (id, type, etc.)
    private profileUi: ProfileUiService// Service pour gérer les aspects UI liés aux profils (ex: construction des URLs d'upload, gestion des erreurs d'image, etc.)
  ) {
    this.bootstrapCurrentUser();// Initialise les données de l'utilisateur actuel à partir du service d'authentification ou de session
  }

  

  private bootstrapCurrentUser(): void {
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
    } else {
      this.u = null;
      this.userType = '';
      this.backRoute = '/';
    }
  }

  private getCardShareUrl(): string {
    if (typeof window === 'undefined') {
      return 'http://localhost:4200/card';
    }// Si les informations de l'utilisateur et de son type sont disponibles, construit une URL de partage spécifique pour ce profil.

    if (this.u?.id && this.userType) {
      return `${window.location.origin}/share/${this.userType}/${this.u.id}`;
    }// Si les informations ne sont pas disponibles, retourne l'URL actuelle ou une URL par défaut.

    return window.location.href || `${window.location.origin}/card`;
  } // Construit l'URL de partage de la carte en fonction de l'utilisateur actuel et de son type. 
   // Si les informations ne sont pas disponibles, retourne l'URL actuelle ou une URL par défaut.

  private applyMetaTags(): void {
    if (!this.u) return;

    this.meta.updateTag({ property: 'og:title', content: `Profil de ${this.u.nom}` });
    this.meta.updateTag({ property: 'og:description', content: `Contactez ${this.u.prenom} sur SUPADATA` });
    this.meta.updateTag({ property: 'og:url', content: this.getCardShareUrl() });
    this.meta.updateTag({
      property: 'og:image',
      content: this.getUploadUrl(this.u?.profilepicture, this.placeholders.avatar)
    });
  }

  private hydrateUser(user: any, type: string): void {
    this.u = user;
    this.userType = type;
    this.resetContactEmailForm(false);
    this.updateQrData();
    this.applyMetaTags();
  }

  private mapRouteType(type: string | null): string {
    if (!type) {
      return '';
    }

    if (type === 'employe') {
      return 'employer';
    }

    return type;
  }

  private loadUserByType(type: string, id: number): void {
    if (type === 'entreprise') {
      this.service.findRentrepriseById(id).subscribe({
        next: (res) => {
          if (res) this.hydrateUser(res, 'entreprise');
        }
      });
      return;
    }

    if (type === 'employer') {
      this.service.findEmployerById(id).subscribe({
        next: (res) => {
          if (res) this.hydrateUser(res, 'employer');
        }
      });
      return;
    }

    if (type === 'particulier') {
      this.service.findParticulierById(id).subscribe({
        next: (res) => {
          if (res) this.hydrateUser(res, 'particulier');
        }
      });
    }
  }

  updateQrData() {
    if (!this.u) {
      this.qrData = '';
      return;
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

  ngOnInit() {
    const routeType = this.mapRouteType(this.route.snapshot.paramMap.get('type'));
    const routeId = Number(this.route.snapshot.paramMap.get('id'));
    const profileRole = this.mapRouteType(this.route.snapshot.queryParamMap.get('role'));

    if (routeType && routeId) {
      this.isPublicView = true;
      this.backRoute = '/';
      this.loadUserByType(routeType, routeId);
      return;
    }

    if (profileRole && routeId) {
      this.isPublicView = true;
      this.backRoute = '/';
      this.loadUserByType(profileRole, routeId);
      return;
    }

    this.isPublicView = false;
    this.updateQrData();
    this.applyMetaTags();

    if (this.userType === 'entreprise' && this.u?.id) {
      this.loadUserByType('entreprise', this.u.id);
    } else if (this.userType === 'employer' && this.u?.id) {
      this.loadUserByType('employer', this.u.id);
    } else if (this.userType === 'particulier' && this.u?.id) {
      this.loadUserByType('particulier', this.u.id);
    }
  }

  shareOnFacebook() {
    const shareUrl = this.getCardShareUrl();
    const message = [
      `${this.u?.nom || ''} ${this.u?.prenom || ''}`.trim(),
      this.u?.jobtitle ? `Poste: ${this.u.jobtitle}` : '',
      this.u?.email ? `Email: ${this.u.email}` : '',
      'Découvrez ma carte digitale sur SUPADATA.'
    ]
      .filter(Boolean)
      .join(' | ');

    const facebookShareUrl =
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(message)}`;

    window.open(facebookShareUrl, '_blank', 'noopener,noreferrer');
  }

  shareOnLinkedIn() {
    const urlToShare = encodeURIComponent(this.getCardShareUrl());
    const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${urlToShare}`;

    window.open(linkedInShareUrl, '_blank', 'noopener,noreferrer');
  }

  copyShareLink() {
    const shareUrl = this.getCardShareUrl();
    const setCopiedState = () => {
      this.copyLinkLabel = 'Lien copie';
      if (this.copyFeedbackTimer) clearTimeout(this.copyFeedbackTimer);
      this.copyFeedbackTimer = setTimeout(() => {
        this.copyLinkLabel = 'Copier le lien';
      }, 2200);
    };

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl)
        .then(() => {
          setCopiedState();
        })
        .catch(() => {
          window.prompt('Copiez ce lien :', shareUrl);
        });
      return;
    }

    window.prompt('Copiez ce lien :', shareUrl);
  }

  shareViaEmail() {
    const subject = encodeURIComponent('Check out this profile!');
    const body = encodeURIComponent(
      `Voici les details du profil :\n\n` +
      `Nom: ${this.u.nom}\n` +
      `Prenom: ${this.u.prenom}\n` +
      `Email: ${this.u.email}\n\n` +
      `Lien: ${this.getCardShareUrl()}`
    );

    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }

  // Telecharge la carte sous forme de contact VCF pour l'import sur mobile ou ordinateur.
  downloadCard(): void {
    if (!this.u) {
      return;
    }

    const fullName = `${this.u?.nom || ''} ${this.u?.prenom || ''}`.trim();
    const fileName = `${(fullName || 'carte').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '_')}.vcf`;
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${fullName}`,
      `N:${this.u?.nom || ''};${this.u?.prenom || ''};;;`,
      this.u?.jobtitle ? `TITLE:${this.u.jobtitle}` : '',
      this.u?.companyname ? `ORG:${this.u.companyname}` : '',
      this.u?.telephone ? `TEL;TYPE=CELL:${this.u.telephone}` : '',
      this.u?.email ? `EMAIL;TYPE=INTERNET:${this.u.email}` : '',
      this.u?.adresse ? `ADR;TYPE=WORK:;;${this.u.adresse};;;;` : '',
      this.formatUrl(this.u?.urlcompany) ? `URL:${this.formatUrl(this.u?.urlcompany)}` : '',
      this.getCardShareUrl() ? `NOTE:Carte digitale SUPADATA - ${this.getCardShareUrl()}` : '',
      'END:VCARD'
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/vcard;charset=utf-8' });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(downloadUrl);
  }

  sendCardContactEmail(): void {
    this.contactEmailSuccess = '';
    this.contactEmailError = '';

    const email = this.visitorEmail.trim();
    if (!this.isEmailValid(email)) {
      this.contactEmailError = 'Veuillez saisir une adresse email valide.';
      return;
    }

    if (!this.u?.email) {
      this.contactEmailError = 'Cette carte ne contient pas un email proprietaire valide.';
      return;
    }

    this.contactEmailSending = true;

    this.service.sendCardContactEmail({
      // Email mta3 el visiteur elli ktebou fel modal.
      visitorEmail: email,

      // Email mta3 sahib el carte.
      ownerEmail: this.u.email,

      // Les infos mta3 el carte. Nabaathouhom mel frontend khater deja mawjoudin fi this.u.
      nom: this.u.nom,
      prenom: this.u.prenom,
      jobtitle: this.u.jobtitle,
      companyname: this.u.companyname,
      telephone: this.u.telephone ? String(this.u.telephone) : '',
      adresse: this.u.adresse,
      urlcompany: this.u.urlcompany,
      fblink: this.u.fblink || this.u.fbLink,
      linkedinlink: this.u.linkedinlink || this.u.linkedinLink,
      githublink: this.u.githublink || this.u.githubLink,
      cardUrl: this.getCardShareUrl()
    }).subscribe({
      next: (res) => {
        this.contactEmailSuccess = res?.message || 'Les informations de la carte ont ete envoyees avec succes.';
        this.visitorEmail = '';
        this.contactEmailSending = false;
      },
      error: (error) => {
        this.contactEmailError = error?.error?.message || 'Une erreur est survenue pendant l envoi. Veuillez reessayer.';
        this.contactEmailSending = false;
      }
    });
  }

  resetContactEmailForm(clearEmail = true): void {
    if (clearEmail) {
      this.visitorEmail = '';
    }

    this.contactEmailSending = false;
    this.contactEmailSuccess = '';
    this.contactEmailError = '';
  }

  private isEmailValid(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  cardCssVars(u: any): Record<string, string> {
    const color = u?.primaryColor || u?.themeColor || u?.color || u?.couleur || '#5b8cff';
    const font = u?.fontFamily || u?.font || 'system-ui, sans-serif';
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

 
}
