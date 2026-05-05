export class Particulier {
    constructor(
        public id?:     number,
        public nom?:    string,
        public prenom?: string,
        public email?:  string,
        public pwd?:    string,
        public telephone?:    number,
        public adresse?:string,
        public isPublic?: boolean | null
    ) {}
}
