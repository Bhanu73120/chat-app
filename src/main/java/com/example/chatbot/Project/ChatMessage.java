package com.example.chatbot.Project;



import java.time.Instant;

import jakarta.persistence.*;

@Entity
@Table(name = "chat_messages")
public class ChatMessage {

    public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getSessionId() {
		return sessionId;
	}

	public void setSessionId(String sessionId) {
		this.sessionId = sessionId;
	}

	public String getSender() {
		return sender;
	}

	public void setSender(String sender) {
		this.sender = sender;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public Instant getTimestamp() {
		return timestamp;
	}

	public void setTimestamp(Instant timestamp) {
		this.timestamp = timestamp;
	}

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Override
	public String toString() {
		return "ChatMessage [id=" + id + ", sessionId=" + sessionId + ", sender=" + sender + ", message=" + message
				+ ", timestamp=" + timestamp + "]";
	}

	private String sessionId;
    private String sender;      // USER or BOT
    private String message;
    private Instant timestamp;

    public ChatMessage() {
        this.timestamp = Instant.now();
    }

    public ChatMessage(String sessionId, String sender, String message) {
        this.sessionId = sessionId;
        this.sender = sender;
        this.message = message;
        this.timestamp = Instant.now();
    }

    // Getters and Setters
}
