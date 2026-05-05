package com.projet.supadata.dto;

import lombok.Data;

@Data
public class CardContactRequest {
    // Email mta3 el visiteur elli hab yesta9bel les infos mta3 el carte.
    private String visitorEmail;

    // Email mta3 sahib el carte bech touslou notification.
    private String ownerEmail;

    // Les informations mta3 el carte elli bech yetbaathou lel visiteur.
    private String nom;
    private String prenom;
    private String jobtitle;
    private String companyname;
    private String telephone;
    private String adresse;
    private String urlcompany;
    private String fblink;
    private String linkedinlink;
    private String githublink;

    // Lien mta3 el carte digitale.
    private String cardUrl;
}
