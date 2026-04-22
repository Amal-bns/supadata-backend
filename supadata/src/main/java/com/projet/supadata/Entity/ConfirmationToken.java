package com.projet.supadata.Entity;

import jakarta.persistence.*;
import lombok.Data;
import java.util.Date;
import java.util.UUID;

/**
 * Cette classe représente le jeton (token) de confirmation envoyé par e-mail.
 * Elle permet de lier un code unique à un utilisateur (Particulier).
 */
@Entity // Indique que cette classe correspond à une table dans ta base de données MySQL
@Data   // Annotation Lombok qui génère automatiquement les Getters, Setters, toString, etc.
public class ConfirmationToken {

    @Id // Définit la clé primaire
    @GeneratedValue(strategy = GenerationType.AUTO) // Génère l'ID automatiquement
    @Column(name="token_id")
    private Long tokenId;

    @Column(name="confirmation_token")
    private String confirmationToken; // Le code unique (ex: "550e8400-e29b...")

    @Temporal(TemporalType.TIMESTAMP) // Précise que l'on stocke la date ET l'heure précise
    private Date createdDate;

    /* Relation OneToOne : Un token appartient à UN SEUL particulier.
       - fetch = FetchType.LAZY : Charge les données du particulier seulement quand on en a besoin (optimisation).
       - cascade = CascadeType.ALL : Si on supprime/modifie le token, l'action peut se répercuter.
       - orphanRemoval = true : Si le token est détaché du particulier, il est supprimé de la base.
    */
    @OneToOne(targetEntity = Particulier.class, fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(nullable = false, name = "particulier_id") // Clé étrangère vers la table Particulier
    private Particulier particulier;

    // Constructeur utilisé lors de la création d'un nouveau compte
    public ConfirmationToken(Particulier particulier) {
        this.particulier  = particulier;
        this.createdDate = new Date(); // Date actuelle
        // Génère une chaîne de caractères unique et aléatoire
        this.confirmationToken = UUID.randomUUID().toString();
    }

    // Constructeur complet (utile pour certains tests ou manipulations spécifiques)
    public ConfirmationToken(Long tokenId, String confirmationToken, Date createdDate, Particulier particulier) {
        this.tokenId = tokenId;
        this.confirmationToken = confirmationToken;
        this.createdDate = createdDate;
        this.particulier = particulier;
    }

    // Constructeur vide obligatoire pour JPA/Hibernate
    public ConfirmationToken() {
    }


}