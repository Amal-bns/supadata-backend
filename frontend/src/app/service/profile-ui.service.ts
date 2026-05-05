import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ProfileUiService {
  private readonly uploadsBaseUrl = 'http://localhost:8081/api/uploads/';

  // Transforme un chemin backend en URL image exploitable par Angular.
  getUploadUrl(value: unknown, fallback: string): string {
    if (!value || typeof value !== 'string') {
      return fallback;
    }

    if (/^https?:\/\//i.test(value)) {
      return value;
    }

    return `${this.uploadsBaseUrl}${value}`;
  }

  // Normalise les liens externes pour eviter les href invalides sans protocole.
  formatUrl(value: unknown): string | null {
    if (!value || typeof value !== 'string') {
      return null;
    }

    let url = value.trim();
    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }

    return url;
  }

  // Remplace l'image casse par un visuel par defaut.
  onImgError(event: Event, fallback: string): void {
    const img = event.target as HTMLImageElement | null;
    if (img) {
      img.src = fallback;
    }
  }
}
