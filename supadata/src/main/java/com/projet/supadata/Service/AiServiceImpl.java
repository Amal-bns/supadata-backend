package com.projet.supadata.Service;

import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class AiServiceImpl implements AiService {

    @Override
    public String getResponse(String message) {
        String text = message == null ? "" : message.toLowerCase(Locale.ROOT);

        if (text.contains("activation")) {
            return "Pour activer votre compte, ouvrez l'email de confirmation puis cliquez sur le lien d'activation.";
        }

        if (text.contains("carte")) {
            return "Pour creer votre carte digitale, connectez-vous puis allez dans la section 'Ma carte' et completez les champs.";
        }
        if (text.contains("login") || text.contains("connexion")) {
            return "Pour vous connecter, cliquez sur 'Connexion' en haut à droite et choisissez 'Se connecter en tant que (particulier,employer ou entreprise)', puis entrez votre adresse email et mot de passe.";
        }
       if(text.contains("registration") || text.contains("inscription") || text.contains("cree un compte") || text.contains("s'inscrire")) {
           return "Pour vous inscrire, cliquez sur 'cree un compte' au dessous de formulaire de login le et remplissez le formulaire avec vos informations.";
       }
       if(text.contains("modifier") || text.contains("update") || text.contains("changer")) {
           return "Pour modifier votre compte, connectez-vous puis allez dans 'Mon compte' et cliquez sur 'Modifier mes informations'.";
       }
       if(text.contains("fichier") || text.contains("document") || text.contains("upload")) {
           return "Pour telecharger vos fichier (csv , xlsx ou excel), connectez-vous puis allez dans 'Mon compte' et cliquez sur 'telecharger un fichier'.";
       }
       if(text.contains("ticket") || text.contains("support") || text.contains("aide") || text.contains("assistance")) {
             return "Pour contacter le support, cliquez sur 'Contact' en bas de page et remplissez le formulaire de contact avec votre nom, email, sujet et message. Notre équipe de support vous répondra dans les plus brefs délais.";
       }
       if(text.contains("supadata") || text.contains("plateforme") || text.contains("service")) {
           return "Supadata est une plateforme de carte de visite digitale qui vous permet de créer, gérer et partager votre carte de visite en ligne. Notre service est conçu pour les particuliers, les employeurs et les entreprises qui souhaitent avoir une présence professionnelle en ligne et faciliter le partage de leurs informations de contact.";
         }

        return "ESCALATE";
    }
}

