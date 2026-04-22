import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { CrudService } from '../service/crud.service';
import { Employer } from '../Entities/Employer.Entities';

declare var google:any;
@Component({
  selector: 'app-login-employer',
  templateUrl: './login-employer.component.html',
  styleUrls: ['./login-employer.component.css', '../shared/login-shared.css']
})
export class LoginEmployerComponent {
 loginForm: FormGroup;
 loginAttempts = 0;
 isLocked = false;
  timeLeft = 15;
  timerInterval: any;
  showPassword = false;
  messageCommande='';

  constructor(
    private fb: FormBuilder,
    private service: CrudService,
    private router: Router,
    
  ) { 
    let formControls = {
      email: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Z0-9._%+-]+@gmail\\.com$')
      ]),
      pwd: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern('^[a-zA-Z0-9.]+$')
      ])
    }
    this.loginForm = this.fb.group(formControls);
  }

  get email() { return this.loginForm.get('email'); }
  get pwd() { return this.loginForm.get('pwd'); }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  startTimer() {
    this.isLocked = true;
    this.timeLeft = 15;
    
    // Create and show the timer dialog
    const timerDialog = Swal.fire({
      title: 'Compte bloqué',
      html: 'Temps restant: <strong></strong> secondes.',
      timer: 25000,
      timerProgressBar: true,
      allowOutsideClick: false,
      didOpen: () => {
        const content = Swal.getHtmlContainer();
        const timerElement = content?.querySelector('strong');
        this.timerInterval = setInterval(() => {
          this.timeLeft--;
          if (timerElement) {
            timerElement.textContent = this.timeLeft.toString();
          }
        }, 1000);
      },
      willClose: () => {
        clearInterval(this.timerInterval);
      }
    }).then((result) => {
      this.isLocked = false;
      this.loginAttempts = 0;
      if (result.dismiss === Swal.DismissReason.timer) {
        Swal.fire({
          icon: 'info',
          title: 'Débloqué',
          text: 'Vous pouvez maintenant réessayer de vous connecter.',
          timer: 2000,
          showConfirmButton: false
        });
      }
    });
  }

  login() {
    if (this.isLocked) {
      Swal.fire({
        icon: 'error',
        title: 'Accès temporairement bloqué',
        text: `Veuillez attendre ${this.timeLeft} secondes avant de réessayer.`,
        showConfirmButton: true
      });
      return;
    }

    if (this.loginForm.invalid) {
      let errorMessage = '';
      if (this.email?.errors) {
        if (this.email.errors['required']) {
          errorMessage += 'L\'email est requis.\n';
        } else if (this.email.errors['pattern']) {
          errorMessage += 'L\'email doit se terminer par @gmail.com\n';
        }
      }
      if (this.pwd?.errors) {
        if (this.pwd.errors['required']) {
          errorMessage += 'Le mot de passe est requis.\n';
        } else if (this.pwd.errors['minlength']) {
          errorMessage += 'Le mot de passe doit contenir au moins 3 caractères.\n';
        } else if (this.pwd.errors['pattern']) {
          errorMessage += 'Le mot de passe ne doit contenir que des caractères alphanumériques.\n';
        }
      }

      Swal.fire({
        icon: 'error',
        title: 'Champs invalides',
        text: errorMessage.trim(),
        showConfirmButton: true
      });
      return;
    }
let data = this.loginForm.value;
  let employer = new Employer(null, null, null, null, null, null, null, null, null, data.email, data.pwd, null, null, null, null, null, null, null, null);

  this.service.loginEmployer(employer).subscribe({
    next: (res) => {
      // ✅ 1. Check ken el prof taleb changement password
      if (res.message === "FORCE_PASSWORD_CHANGE") {
        Swal.fire({
          icon: 'info',
          title: 'Première connexion',
          text: 'Veuillez changer votre mot de passe.',
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          // Houni n'hazzouh lel page jdida
          this.router.navigate(['/change-password'], { queryParams: { id: res.id } });
        });
        return; // Nwa9fou houni, ma nkammlouch el login normal
      }
      // ✅ 2. Login normal (ken mouch jdid)
      let token = res.token;
      localStorage.setItem("myTokenEmployer", token);
      localStorage.setItem("role", res.role);
      
      Swal.fire({
        icon: 'success',
        title: 'Connecté',
        text: 'Connexion réussie !',
        timer: 1500,
        showConfirmButton: false
      }).then(() => {
        this.router.navigate(['/interfaceemployer']);
      });
    },
    error: (err) => {
        console.error('Erreur de connexion:', err);
        this.loginAttempts++;
        
        if (this.loginAttempts >= 3) {
          this.startTimer();
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Erreur de connexion',
            text: `Email ou mot de passe incorrect. Tentative ${this.loginAttempts}/3`,
            showConfirmButton: true
          });
        }
      }
  });
}
      
 ngOnInit() {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {

      
      google.accounts.id.initialize({
        client_id:'1053251965435-r9gml2e45fieb2p595h22h622fsc8drd.apps.googleusercontent.com',
        callback: this.handleCredentialResponse.bind(this)
      });

      google.accounts.id.renderButton(
        document.getElementById('g_id_signin'),
        { theme: 'outline', size: 'medium', shape: 'pill', text: 'continue_with' }
      );

      google.accounts.id.prompt();
    };
}

handleCredentialResponse(response: any): void {
    const idToken = response.credential;
    console.log("ID Token:", idToken);

    this.service.signInWithGoogle(idToken).subscribe(
      res => {
        console.log('Connexion réussie via Google!', res);
        localStorage.setItem("myTokenEmploye", res.token);
        this.router.navigate(['/interfaceemployer']).then(() => window.location.reload());
      },
      err => {
        console.error('Erreur de connexion Google:', err);
        this.messageCommande = `
          <div class="alert alert-danger" role="alert">
            Erreur lors de la connexion avec Google.
          </div>`;
      }
    );
  }
  ngOnDestroy() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }
  

}
