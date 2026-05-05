import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { CrudService } from '../service/crud.service';
import { Contact } from '../Entities/Contact.Entities';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
  ContactForm: FormGroup;
  submitted = false;
  isLoading = false;
  activePanel: 'assistant' | 'contact' = 'assistant';

  constructor(
    private services: CrudService,
    private fb: FormBuilder
  ) {
    this.ContactForm = this.fb.group({
      nom: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")
      ]),
      email: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Z0-9._%+-]+@gmail\\.com$')
      ]),
      sujet: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")
      ]),
      msg: new FormControl('', [
        Validators.required,
        Validators.minLength(5),
        Validators.pattern("^[a-zA-Z0-9À-ÿ\\s,.'!?()@:/_-]+$")
      ])
    });
  }

  get nom() {
    return this.ContactForm.get('nom');
  }

  get sujet() {
    return this.ContactForm.get('sujet');
  }

  get email() {
    return this.ContactForm.get('email');
  }

  get msg() {
    return this.ContactForm.get('msg');
  }

  setActivePanel(panel: 'assistant' | 'contact'): void {
    this.activePanel = panel;
  }

  getErrorMessage(control: any, fieldName: string): string {
    if (control.hasError('required')) {
      return `Le champ ${fieldName} est obligatoire`;
    }

    if (control.hasError('minlength')) {
      return `Le champ ${fieldName} doit contenir au moins ${control.errors.minlength.requiredLength} caracteres`;
    }

    if (control.hasError('pattern')) {
      switch (fieldName) {
        case 'nom':
          return 'Seuls les caracteres alphabetiques sont autorises';
        case 'sujet':
          return 'Le sujet doit rester simple et lisible';
        case 'email':
          return "L'email doit se terminer par @gmail.com";
        case 'msg':
          return 'Le message contient des caracteres invalides';
        default:
          return 'Format invalide';
      }
    }

    return '';
  }

  addNewContact(): void {
    this.submitted = true;

    if (this.ContactForm.invalid) {
      this.ContactForm.markAllAsTouched();
      Swal.fire({
        icon: 'error',
        title: 'Formulaire incomplet',
        text: 'Veuillez verifier les champs avant envoi.'
      });
      return;
    }

    this.isLoading = true;

    const data = this.ContactForm.value;
    const contact = new Contact(undefined, data.nom, data.email, data.sujet, data.msg);

    this.services.addContact(contact).subscribe({
      next: () => {
        this.isLoading = false;
        this.ContactForm.reset();
        this.submitted = false;

        Swal.fire({
          icon: 'success',
          title: 'Message envoye',
          text: 'Notre equipe va revenir vers vous rapidement.'
        });
      },
      error: (err) => {
        this.isLoading = false;
        console.error(err);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: "Une erreur s'est produite lors de l'envoi. Veuillez reessayer."
        });
      }
    });
  }
}
