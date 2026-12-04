//package com.example.demo.websocket;
//
//
//import java.nio.charset.StandardCharsets;
//
//import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
//import org.springframework.data.redis.connection.Message;
//import org.springframework.data.redis.connection.MessageListener;
//import org.springframework.messaging.simp.SimpMessagingTemplate;
//import org.springframework.stereotype.Component;
//
//import lombok.RequiredArgsConstructor;
//
//@Component
//@RequiredArgsConstructor
//@ConditionalOnProperty(
//	    name = "app.redis.enabled",
//	    havingValue = "true"
//	)
//public class RedisAlertSubscriber implements MessageListener {
//
//    private final SimpMessagingTemplate messagingTemplate;
//
//    @Override
//    public void onMessage(Message message, byte[] pattern) {
//
//        String data = new String(
//                message.getBody(), StandardCharsets.UTF_8);
//
//        messagingTemplate.convertAndSend("/topic/alerts", data);
//    }
//}