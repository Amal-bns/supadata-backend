package com.projet.supadata.Service;

import com.projet.supadata.dto.ChatRequestDto;
import com.projet.supadata.dto.ChatResponseDto;

public interface ChatService {
    ChatResponseDto handleChat(ChatRequestDto request);
}

