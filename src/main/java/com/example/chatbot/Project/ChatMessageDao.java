package com.example.chatbot.Project;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChatMessageDao extends JpaRepository<ChatMessage, Long> {

	
	@Query(
		      value = """
		              SELECT *
		              FROM chat_messages
		              WHERE session_id = :sessionId
		              ORDER BY timestamp ASC
		              """,
		      nativeQuery = true
		    )
		    List<ChatMessage> findBysessionId(@Param("sessionId") String sessionId);
}