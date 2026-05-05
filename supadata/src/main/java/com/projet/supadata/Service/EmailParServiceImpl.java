package com.projet.supadata.Service;

import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component // ← Utiliser @Component pour que Spring puisse détecter cette classe et l'injecter là où nécessaire
@Slf4j // ← Lombok pour le logging, si tu veux ajouter des logs dans cette classe
public class EmailParServiceImpl implements EmailParService{

    @Autowired
    private JavaMailSender emailSender;
    private JavaMailSender javaMailSender;

    @Autowired
    public void  EmailService(JavaMailSender javaMailSender) {
        this.javaMailSender = javaMailSender;
    }
//async permet d'exécuter la méthode de manière asynchrone, c'est-à-dire dans un thread séparé, ce qui peut améliorer les performances et la réactivité de l'application,
// surtout pour les opérations qui peuvent prendre du temps, comme l'envoi d'e-mails.
    @Async
    public MimeMessage createMimeMessage(){
        return javaMailSender.createMimeMessage();
    }
    // Cette méthode envoie un e-mail en utilisant le JavaMailSender. Elle est annotée avec
    // @Async pour permettre l'exécution asynchrone, ce qui peut améliorer les performances de l'application.
    public void SendEmail(MimeMessage message) {
        javaMailSender.send(message);
    }

}

