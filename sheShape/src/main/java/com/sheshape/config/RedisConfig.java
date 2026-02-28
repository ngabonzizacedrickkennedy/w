package com.sheshape.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;

@Configuration
public class RedisConfig {

    @Bean
    public RedisCacheManager cacheManager(RedisConnectionFactory factory) {


        RedisCacheConfiguration defaultConfig = RedisCacheConfiguration.defaultCacheConfig()
                .serializeKeysWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
                .serializeValuesWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(new GenericJackson2JsonRedisSerializer()))
                .disableCachingNullValues();


        Map<String, RedisCacheConfiguration> cacheConfigs = new HashMap<>();

        cacheConfigs.put("activeProducts",       ttl(defaultConfig, 5));
        cacheConfigs.put("allProducts",          ttl(defaultConfig, 5));
        cacheConfigs.put("product",              ttl(defaultConfig, 5));
        cacheConfigs.put("productsByCategory",   ttl(defaultConfig, 5));
        cacheConfigs.put("productsInStock",      ttl(defaultConfig, 5));


        cacheConfigs.put("allGymPrograms",          ttl(defaultConfig, 10));
        cacheConfigs.put("activeGymPrograms",        ttl(defaultConfig, 10));
        cacheConfigs.put("gymProgram",               ttl(defaultConfig, 10));
        cacheConfigs.put("gymProgramsByTrainer",     ttl(defaultConfig, 10));
        cacheConfigs.put("gymSessions",              ttl(defaultConfig, 10));


        cacheConfigs.put("allNutritionPlans",              ttl(defaultConfig, 10));
        cacheConfigs.put("activeNutritionPlans",           ttl(defaultConfig, 10));
        cacheConfigs.put("nutritionPlan",                  ttl(defaultConfig, 10));
        cacheConfigs.put("nutritionPlansByNutritionist",   ttl(defaultConfig, 10));


        cacheConfigs.put("successStories",      ttl(defaultConfig, 30));
        cacheConfigs.put("feedbackStats",       ttl(defaultConfig, 30));
        cacheConfigs.put("averageRating",       ttl(defaultConfig, 30));


        cacheConfigs.put("homeStatistics",       ttl(defaultConfig, 30));
        cacheConfigs.put("nutritionStatistics",  ttl(defaultConfig, 30));
        cacheConfigs.put("programStatistics",    ttl(defaultConfig, 30));

        cacheConfigs.put("companySettings", ttl(defaultConfig, 60));

        return RedisCacheManager.builder(factory)
                .cacheDefaults(defaultConfig.entryTtl(Duration.ofMinutes(5)))
                .withInitialCacheConfigurations(cacheConfigs)
                .build();
    }

    private RedisCacheConfiguration ttl(RedisCacheConfiguration base, long minutes) {
        return base.entryTtl(Duration.ofMinutes(minutes));
    }
}