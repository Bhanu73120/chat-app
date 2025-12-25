package com.example.chatbot.Project;


import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin
public class ChatController {

    private final ChatServiceImpl chatService;

    public ChatController(ChatServiceImpl chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/send")
    public ChatMessage sendMessage(
            @RequestParam String sessionId,@RequestParam String user,
            @RequestBody String message) {

        return chatService.processUserMessage(sessionId, message,user);
    }

    @GetMapping("/history/{sessionId}/{user}")
    public List<ChatMessage> getChatHistory(
            @PathVariable String sessionId,@PathVariable String user) {

        return chatService.getChatHistory(sessionId,user);
    }
}

