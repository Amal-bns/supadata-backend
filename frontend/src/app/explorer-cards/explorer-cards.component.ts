import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { PublicUserCard } from '../Entities/PublicUserCard.Entities';
import { CrudService } from '../service/crud.service';

@Component({
  selector: 'app-explorer-cards',
  templateUrl: './explorer-cards.component.html',
  styleUrls: ['./explorer-cards.component.css']
})
export class ExplorerCardsComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private readonly searchSubject = new Subject<string>();
  private readonly uploadsBaseUrl = 'http://localhost:8081/api/uploads/';

  users: PublicUserCard[] = [];
  paginatedUsers: PublicUserCard[] = [];
  searchKeyword = '';
  selectedRole = '';
  isLoading = false;
  currentPage = 1;
  readonly pageSize = 9;
  totalPages = 1;

  readonly roleOptions = [
    { label: 'Tous les roles', value: '' },
    { label: 'Particulier', value: 'particulier' },
    { label: 'Entreprise', value: 'entreprise' },
    { label: 'Employe', value: 'employe' }
  ];

  readonly placeholders = {
    avatar: 'assets/img/slider/avatar.jpg'
  };

  constructor(private crudService: CrudService) {}

  ngOnInit(): void {
    this.searchSubject
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe((keyword) => {
        this.fetchUsers(keyword);
      });

    this.fetchUsers();
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.searchSubject.next(this.searchKeyword.trim());
  }

  onRoleChange(): void {
    this.currentPage = 1;
    this.fetchUsers(this.searchKeyword.trim());
  }

  fetchUsers(keyword: string = ''): void {
    this.isLoading = true;

    const request$ = keyword
      ? this.crudService.searchPublicUsers(keyword, this.selectedRole)
      : this.crudService.getPublicUsers(this.selectedRole);

    request$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (users) => {
          this.users = users ?? [];
          this.updatePagination();
          this.isLoading = false;
        },
        error: () => {
          this.users = [];
          this.updatePagination();
          this.isLoading = false;
        }
      });
  }

  updatePagination(): void {
    this.totalPages = Math.max(1, Math.ceil(this.users.length / this.pageSize));
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedUsers = this.users.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) {
      return;
    }

    this.currentPage = page;
    this.updatePagination();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  getProfileLink(user: PublicUserCard): string[] {
    return ['/profile', String(user.id)];
  }

  getProfileQueryParams(user: PublicUserCard): { role: string } {
    return { role: user.role };
  }

  getRoleLabel(role: string | null | undefined): string {
    switch ((role || '').toLowerCase()) {
      case 'particulier':
        return 'Particulier';
      case 'entreprise':
        return 'Entreprise';
      case 'employe':
        return 'Employe';
      default:
        return 'Profil public';
    }
  }

  getImageUrl(value: string | null | undefined): string {
    if (!value) {
      return this.placeholders.avatar;
    }

    if (/^https?:\/\//i.test(value)) {
      return value;
    }

    return `${this.uploadsBaseUrl}${value}`;
  }

  trackByUser(index: number, user: PublicUserCard): number {
    return user.id ?? index;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
