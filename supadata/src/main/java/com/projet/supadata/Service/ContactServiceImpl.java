package com.projet.supadata.Service;

import com.projet.supadata.Entity.Contact;
import com.projet.supadata.Repository.ContactRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
public class ContactServiceImpl implements ContactService {

    @Autowired
    ContactRepository contactRepository;

    @Autowired
    EmailService emailService;

    @Override
    public List<Contact> AfficherContact() {

        return contactRepository.findAll();
    }

    @Override
    public void supprimerContact(Long id) {

        contactRepository.deleteById(id);
    }

    public Contact ajouterContact(Contact contact) {
        Contact saved = contactRepository.save(contact);

        // Email à l'administrateur
        String adminEmail = "amalbensalah441@gmail"; // ← ton email admin
        String sujet = "📩 Nouveau message de contact : " + contact.getSubject();
        String corps = """
                Nouveau message reçu via le formulaire de contact :
                
                Nom     : %s
                Email   : %s
                Sujet   : %s
                Message : %s
                """.formatted(
                contact.getNom(),
                contact.getEmail(),
                contact.getSubject(),
                contact.getMsg()
        );

        emailService.SendSimpleMessage(adminEmail, sujet, corps);

        return saved;
    }
}

