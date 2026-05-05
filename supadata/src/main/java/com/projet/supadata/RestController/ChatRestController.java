package com.projet.supadata.RestController;

import com.projet.supadata.Service.ChatService;
import com.projet.supadata.dto.ChatRequestDto;
import com.projet.supadata.dto.ChatResponseDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/chat")
@CrossOrigin("*")
@RequiredArgsConstructor
public class ChatRestController {

    private final ChatService chatService;

    @PostMapping
    public ResponseEntity<ChatResponseDto> chat(@Valid @RequestBody ChatRequestDto request) {
        return ResponseEntity.ok(chatService.handleChat(request));
    }
}

