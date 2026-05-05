package com.projet.supadata.Service;

import com.projet.supadata.Entity.ChatMessage;
import com.projet.supadata.Entity.SupportTicket;
import com.projet.supadata.Repository.ChatMessageRepository;
import com.projet.supadata.Repository.SupportTicketRepository;
import com.projet.supadata.dto.ChatRequestDto;
import com.projet.supadata.dto.ChatResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {
    private static final String ESCALATE = "ESCALATE";
    private final ChatMessageRepository chatMessageRepository;
    private final SupportTicketRepository supportTicketRepository;
    private final AiService aiService;
    private final EmailService emailService;

    @Value("${app.support.admin-email}")
    private String adminEmail;

    @Override
    public ChatResponseDto handleChat(ChatRequestDto request) {
        chatMessageRepository.save(ChatMessage.builder()
                .sender("USER")
                .content(request.getMessage())
                .userId(null)
                .build());

        String aiResponse = aiService.getResponse(request.getMessage());

        chatMessageRepository.save(ChatMessage.builder()
                .sender("AI")
                .content(aiResponse)
                .userId(null)
                .build());

        if (ESCALATE.equals(aiResponse)) {
            SupportTicket ticket = supportTicketRepository.save(
                    SupportTicket.builder()
                            .name(request.getName())
                            .email(request.getEmail())
                            .message(request.getMessage())
                            .status("OPEN")
                            .source("AI")
                            .build()
            );

            String subject = "[Support] Nouveau ticket #" + ticket.getId();
            String body = """
                    Un ticket support a ete cree automatiquement par le chat AI.

                    Ticket ID : %d
                    Nom       : %s
                    Email     : %s
                    Message   : %s
                    Status    : %s
                    Source    : %s
                    """.formatted(
                    ticket.getId(),
                    ticket.getName(),
                    ticket.getEmail(),
                    ticket.getMessage(),
                    ticket.getStatus(),
                    ticket.getSource()
            );

            emailService.SendSimpleMessage(adminEmail, subject, body);

            return ChatResponseDto.builder()
                    .response("Votre demande est en cours d'escalade vers un administrateur. Nous vous contacterons par email dès que possible.")
                    .escalated(true)
                    .ticketId(ticket.getId())
                    .build();
        }

        return ChatResponseDto.builder()
                .response(aiResponse)
                .escalated(false)
                .ticketId(null)
                .build();
    }
}
