package com.projet.supadata.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ChatResponseDto {
    private String response;
    private boolean escalated;
    private Long ticketId;
}

