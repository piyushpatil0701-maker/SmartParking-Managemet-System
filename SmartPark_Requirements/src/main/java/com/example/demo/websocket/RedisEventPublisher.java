//package com.example.demo.websocket;
//
//
//import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
//import org.springframework.data.redis.core.StringRedisTemplate;
//import org.springframework.stereotype.Service;
//
//import lombok.RequiredArgsConstructor;
//
//@Service
//@RequiredArgsConstructor
//@ConditionalOnProperty(
//	    name = "app.redis.enabled",
//	    havingValue = "true"
//	)
//public class RedisEventPublisher {
//
//    private final StringRedisTemplate redisTemplate;
//
//    public void publishSlotUpdate(String message) {
//        redisTemplate.convertAndSend("smartpark:slots", message);
//    }
//
//    public void publishAlert(String message) {
//        redisTemplate.convertAndSend("smartpark:alerts", message);
//    }
//}