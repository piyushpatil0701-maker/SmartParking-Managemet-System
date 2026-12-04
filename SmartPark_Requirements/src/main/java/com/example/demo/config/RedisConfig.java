//package com.example.demo.config;
//
//import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.data.redis.cache.RedisCacheConfiguration;
//import org.springframework.data.redis.cache.RedisCacheManager;
//import org.springframework.data.redis.connection.RedisConnectionFactory;
//import org.springframework.data.redis.core.RedisTemplate;
//import org.springframework.data.redis.core.StringRedisTemplate;
//import org.springframework.data.redis.listener.ChannelTopic;
//import org.springframework.data.redis.listener.RedisMessageListenerContainer;
//import org.springframework.data.redis.serializer.GenericJacksonJsonRedisSerializer;
//import org.springframework.data.redis.serializer.RedisSerializationContext;
//import org.springframework.data.redis.serializer.StringRedisSerializer;
//
//import com.example.demo.websocket.RedisAlertSubscriber;
//import com.example.demo.websocket.RedisSlotSubscriber;
//
//
//@Configuration
//@ConditionalOnProperty(
//    name = "app.redis.enabled",
//    havingValue = "true"
//)
//public class RedisConfig {
//
//	// 1. Redis Cache Configuration
//	@Bean
//	public RedisCacheManager cacheManager(RedisConnectionFactory connectionFactory) {
//
//		GenericJacksonJsonRedisSerializer serializer = GenericJacksonJsonRedisSerializer.builder().build();
//
//		RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
//				.serializeKeysWith(
//						RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
//				.serializeValuesWith(RedisSerializationContext.SerializationPair.fromSerializer(serializer));
//
//		return RedisCacheManager.builder(connectionFactory).cacheDefaults(config).build();
//	}
//
//	// 2. Redis Template
//	@Bean
//	public RedisTemplate<String, Object> redisTemplate(
//	        RedisConnectionFactory connectionFactory) {
//
//	    RedisTemplate<String, Object> template = new RedisTemplate<>();
//
//	    GenericJacksonJsonRedisSerializer serializer =
//	            GenericJacksonJsonRedisSerializer.builder().build();
//
//	    template.setConnectionFactory(connectionFactory);
//
//	    template.setKeySerializer(new StringRedisSerializer());
//	    template.setValueSerializer(serializer);
//
//	    template.setHashKeySerializer(new StringRedisSerializer());
//	    template.setHashValueSerializer(serializer);
//
//	    template.afterPropertiesSet();
//
//	    return template;
//	}
//
//	// 3. String Redis Template
//	@Bean
//	public StringRedisTemplate stringRedisTemplate(RedisConnectionFactory factory) {
//
//		return new StringRedisTemplate(factory);
//	}
//
//	// 4. Redis Slot Channel
//	@Bean
//	public ChannelTopic slotTopic() {
//		return new ChannelTopic("smartpark:slots");
//	}
//
//	// 5. Redis Alert Channel
//	@Bean
//	public ChannelTopic alertTopic() {
//		return new ChannelTopic("smartpark:alerts");
//	}
//
//	// 6. Redis Message Listener
//	@Bean
//	public RedisMessageListenerContainer redisMessageListenerContainer(RedisConnectionFactory factory,
//			RedisSlotSubscriber slotSubscriber, RedisAlertSubscriber alertSubscriber, ChannelTopic slotTopic,
//			ChannelTopic alertTopic) {
//
//		RedisMessageListenerContainer container = new RedisMessageListenerContainer();
//
//		container.setConnectionFactory(factory);
//
//		container.addMessageListener(slotSubscriber, slotTopic);
//
//		container.addMessageListener(alertSubscriber, alertTopic);
//
//		return container;
//	}
//}
