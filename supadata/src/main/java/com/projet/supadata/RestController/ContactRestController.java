package com.projet.supadata.RestController;

import com.projet.supadata.Entity.Contact;
import com.projet.supadata.Service.ContactService;
import com.projet.supadata.Service.EmailService;
import com.projet.supadata.dto.CardContactRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@RestController
@RequestMapping(value = "/contact")
@CrossOrigin("*")
public class ContactRestController {
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}$", Pattern.CASE_INSENSITIVE);

    @Autowired
    ContactService contactService;

    @Autowired
    EmailService emailService;

    @RequestMapping(method = RequestMethod.GET)
    public List<Contact> AfficherContact(){

        return contactService.AfficherContact();
    }

    @RequestMapping(value = "/{id}", method = RequestMethod.DELETE )
    public void SupprimerContact(@PathVariable("id") Long id){
        contactService.supprimerContact(id);

    }

    @RequestMapping(method = RequestMethod.POST)
        public Contact AjouterContact(
                @RequestBody Contact contact){
            return contactService.ajouterContact(contact);
        }

    @PostMapping("/share-card")
    public ResponseEntity<?> shareCardByEmail(@RequestBody CardContactRequest request) {
        // 1) Netcheckiw email mta3 el visiteur elli ktebou fel modal.
        if (request == null || !isValidEmail(request.getVisitorEmail())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Adresse email invalide"));
        }

        // 2) Netcheckiw email mta3 sahib el carte.
        if (!isValidEmail(request.getOwnerEmail())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Cette carte n'a pas d'email proprietaire valide"));
        }

        try {
            // 3) Nabaathou les infos mta3 el carte lel visiteur.
            emailService.SendSimpleMessage(
                    request.getVisitorEmail(),
                    "Votre contact SUPADATA - " + getDisplayName(request),
                    buildVisitorEmail(request)
            );

            // 4) Nabaathou notification lel proprietaire mta3 el carte.
            emailService.SendSimpleMessage(
                    request.getOwnerEmail(),
                    "Nouveau contact depuis votre carte SUPADATA",
                    buildOwnerEmail(request)
            );
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de l'envoi des emails"));
        }

        return ResponseEntity.ok(Map.of("message", "Les informations de la carte ont ete envoyees avec succes"));
    }

    private boolean isValidEmail(String email) {
        return email != null && EMAIL_PATTERN.matcher(email.trim()).matches();
    }

    private String buildVisitorEmail(CardContactRequest request) {
        // Email simple lel visiteur: fih les informations mta3 el carte.
        return "Bonjour,\n\n"
                + "Voici les informations de la carte SUPADATA :\n\n"
                + buildCardDetails(request)
                + "\nVous pouvez enregistrer ce contact dans votre carnet d'adresses.\n";
    }

    private String buildOwnerEmail(CardContactRequest request) {
        // Email simple lel proprietaire: yaaref chkoun enregistrat contact mte3ou.
        return "Bonjour " + getDisplayName(request) + ",\n\n"
                + "Un visiteur a clique sur Enregistrer et a demande les informations de votre carte.\n\n"
                + "Email du visiteur : " + request.getVisitorEmail() + "\n\n"
                + "Carte concernee :\n"
                + buildCardDetails(request);
    }

    private String buildCardDetails(CardContactRequest request) {
        StringBuilder text = new StringBuilder();

        appendDetail(text, "Nom", getDisplayName(request));
        appendDetail(text, "Poste", request.getJobtitle());
        appendDetail(text, "Entreprise", request.getCompanyname());
        appendDetail(text, "Email", request.getOwnerEmail());
        appendDetail(text, "Telephone", request.getTelephone());
        appendDetail(text, "Adresse", request.getAdresse());
        appendDetail(text, "Site web", request.getUrlcompany());
        appendDetail(text, "Facebook", request.getFblink());
        appendDetail(text, "LinkedIn", request.getLinkedinlink());
        appendDetail(text, "GitHub", request.getGithublink());
        appendDetail(text, "Lien carte", request.getCardUrl());

        return text.toString();
    }

    private void appendDetail(StringBuilder text, String label, String value) {
        if (value == null || value.isBlank()) {
            return;
        }

        text.append(label).append(" : ").append(value).append("\n");
    }

    private String getDisplayName(CardContactRequest request) {
        String prenom = request.getPrenom() == null ? "" : request.getPrenom();
        String nom = request.getNom() == null ? "" : request.getNom();
        String value = (prenom + " " + nom).trim();

        return value.isBlank() ? "Contact SUPADATA" : value;
    }
}
