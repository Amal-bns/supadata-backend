package com.projet.supadata.Service;

import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;


@Component
@Slf4j // ← Lombok pour le logging, si tu veux ajouter des logs dans cette classe

public class EmailServiceImpl implements EmailService{
    @Autowired
    private JavaMailSender emailSender;
    @Override
    public void SendSimpleMessage(String to, String subject, String text) {
        SimpleMailMessage message = new SimpleMailMessage(); // ← Utilisation de SimpleMailMessage pour un e-mail simple (sans pièces jointes)
        message.setFrom("amalbensalah441@gmail");
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        try {
            emailSender.send(message);
        } catch (MailException e) {
            log.error(e.getMessage());
        }
    }

    @Override
    public MimeMessage createMimeMessage() {
        return emailSender.createMimeMessage();// ← Utilisation de JavaMailSender pour créer un MimeMessage, qui est plus flexible et permet d'ajouter des pièces jointes, du HTML, etc.
    }

    @Override
    public void SendEmail(MimeMessage message) {
        emailSender.send(message);// ← Utilisation de JavaMailSender pour envoyer un MimeMessage, ce qui permet d'envoyer des e-mails plus complexes avec des pièces jointes, du HTML, etc.
    }

}
