package com.example.chatbot.Project;

import java.util.LinkedList;
import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class ChatServiceImpl  {

    private final ChatMessageDao chatMessageDao;

    public ChatServiceImpl(ChatMessageDao chatMessageDao) {
        this.chatMessageDao = chatMessageDao;
    }

    public ChatMessage processUserMessage(String sessionId, String message,String user) {

    	System.out.println("Saving the infor ::"+ message + " with session Id ::"+ sessionId);
        // Save user message
        ChatMessage userMsg =
                new ChatMessage(sessionId, user, message);
      ChatMessage s =  chatMessageDao.save(userMsg);
      System.out.println("saved object is ::"+s.toString());

        // Custom backend chat logic (NO AI)
        String botReply = generateBotResponse(message);

        ChatMessage botMsg =
                new ChatMessage(sessionId, "BOT", botReply);

        return chatMessageDao.save(botMsg);
    }

    public List<ChatMessage> getChatHistory(String sessionId,String user) {
    	System.out.println("Fetching the data :::"+ sessionId );
    	//System.out.println(chatMessageDao.findAll());
    	
    	 List<ChatMessage> totalResponse = chatMessageDao.findAll();
    	 List<ChatMessage> finalResponse = new LinkedList<>();
    	 
    	 for(ChatMessage cm: totalResponse) {
    		 if(cm.getSessionId().equalsIgnoreCase(sessionId) ) finalResponse.add(cm);
    	 }
    	 

        return finalResponse;
    }

    // Custom deterministic chat logic
    private String generateBotResponse(String message) {

        String msg = message.toLowerCase();

        if (msg.contains("hello")) {
            return "Hello! How can I help you today?";
        }
        if (msg.contains("java")) {
            return "Java is a platform-independent, object-oriented language.";
        }
        if (msg.contains("spring")) {
            return "Spring Boot simplifies Java backend development.";
        }
        if (msg.contains("bye")) {
            return "Goodbye! Have a great day 😊";
        }

        return "Sorry, I didn't understand that. Can you rephrase?";
    }
}
