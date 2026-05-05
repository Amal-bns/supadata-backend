import { Component, HostListener } from '@angular/core';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { CrudService } from '../service/crud.service';
import * as XLSX from 'xlsx';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Employer } from '../Entities/Employer.Entities';
import { ProfileUiService } from '../service/profile-ui.service';

@Component({
  selector: 'app-fichier-csv',
  templateUrl: './fichier-csv.component.html',
  styleUrls: ['./fichier-csv.component.css']
})
export class FichierCsvComponent {

  selectedFile! : File;

  previewData : any[] = [];
  progress = 0;
  message = '';
  userDetailsEntreprise : any;
  employees : any[] = [];
  entrepriseId : number;
  isSidebarOpen = false;
  isProfileMenuOpen = false;
  isSavingVisibility = false;

  readonly placeholders = {
    cover: '/assets/img/placeholders/cover.svg',
    avatar: '/assets/img/slider/avatar.jpg',
    logo: '/assets/img/logo/logos.png'
  };

  constructor(
    private http: HttpClient,
    private service: CrudService,
    private router: Router,
    private profileUi: ProfileUiService
  ) {
    this.userDetailsEntreprise = this.service.userDetailsEntreprise() ?? {};
    this.entrepriseId = this.userDetailsEntreprise.id;
  }

  ngOnInit() {
    this.loadLatestEntrepriseData();
    this.loadEmployees();
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  // Le menu profil est gere par Angular pour rester fiable sur toutes les pages.
  toggleProfileMenu(): void {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  closeProfileMenu(): void {
    this.isProfileMenuOpen = false;
  }

  // Referme le menu quand le clic se fait en dehors du bloc profil.
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.topbar__actions .dropdown')) {
      this.closeProfileMenu();
    }
  }

  loadLatestEntrepriseData(): void {
    const id = this.userDetailsEntreprise?.id;
    if (!id) return;

    this.service.findRentrepriseById(id).subscribe({
      next: (entreprise) => {
        this.userDetailsEntreprise = entreprise;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du profil entreprise:', err);
      }
    });
  }

  loadEmployees() {
    this.service.getEmployersByEntreprise(this.entrepriseId).subscribe(data => {
      this.employees = data;
    });
  }

  // Met a jour uniquement la visibilite publique du profil entreprise.
  onVisibilityChange(event: Event): void {
    const id = this.userDetailsEntreprise?.id;
    const isPublic = !!(event.target as HTMLInputElement | null)?.checked;

    if (!id) {
      return;
    }

    this.isSavingVisibility = true;
    this.service.updateRentrepriseVisibility(id, isPublic).subscribe({
      next: (updatedEntreprise) => {
        this.userDetailsEntreprise = {
          ...this.userDetailsEntreprise,
          ...updatedEntreprise
        };
        this.isSavingVisibility = false;
      },
      error: () => {
        this.isSavingVisibility = false;
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Impossible de mettre a jour la visibilite du profil'
        });
      }
    });
  }

  DeleteEmployer(employer: Employer) {
    Swal.fire({
      title: 'voulez-vous vraiment supprimer cet employeur ?',
      text: `Voulez-vous vraiment supprimer l'employeur "${employer.nom} ${employer.prenom}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        this.service.onDeleteEmployer(employer.id).subscribe({
          next: () => {
            this.employees = this.employees.filter(e => e.id !== employer.id);
            Swal.fire({
              icon: 'success',
              title: 'Supprimé !',
              text: 'L\'employeur a été supprimé avec succès.',
              timer: 2000,
              showConfirmButton: false
            });
          },
          error: (err) => {
            console.error('Erreur lors de la suppression:', err);
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: 'Une erreur est survenue lors de la suppression de l\'employeur.'
            });
          }
        });
      }
    });
  }

  logout() {
    localStorage.clear();
    this.closeSidebar();
    this.closeProfileMenu();
    this.router.navigate(['/']).then(() => {
      window.location.reload();
    });
  }

  downloadCsv() {
    this.http.get('http://localhost:8081/api/fichiercsv/download-template', {
      responseType: 'blob'
    }).subscribe(response => {
      const blob = new Blob([response], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'file.xlsx';
      a.click();

      window.URL.revokeObjectURL(url);
    });
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer?.files.length) {
      this.handleFile(event.dataTransfer.files[0]);
    }
  }

  allowDrop(event: DragEvent) {
    event.preventDefault();
  }

  onFileSelected(event: any) {
    this.handleFile(event.target.files[0]);
  }

  handleFile(file: File) {
    this.selectedFile = file;
    this.readExcel(file);
  }

  readExcel(file: File) {
    const reader = new FileReader();

    reader.onload = (e: any) => {
      const binaryStr = e.target.result;
      const workbook = XLSX.read(binaryStr, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      this.previewData = XLSX.utils.sheet_to_json(sheet);
    };

    reader.readAsBinaryString(file);
  }

  upload() {
    if (!this.selectedFile) return;

    this.service.uploadEmployees(this.selectedFile, this.entrepriseId)
      .subscribe(event => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.progress = Math.round((100 * event.loaded) / event.total);
        }

        if (event.type === HttpEventType.Response) {
          this.message = "Upload terminé avec succès !";
          this.loadEmployees();
        }
      });
  }

  getUploadUrl(value: any, fallback: string): string {
    return this.profileUi.getUploadUrl(value, fallback);
  }

  onImgError(event: any, fallback: string): void {
    this.profileUi.onImgError(event, fallback);
  }
}
