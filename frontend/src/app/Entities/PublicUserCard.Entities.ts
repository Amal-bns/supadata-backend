export interface PublicUserCard {
  id: number;
  role: 'particulier' | 'entreprise' | 'employe' | string;
  nom: string | null;
  prenom: string | null;
  fullName: string | null;
  jobTitle: string | null;
  companyName: string | null;
  profilePicture: string | null;
}
