package com.example.demo.service;


import com.example.demo.model.MetricLog;
import com.example.demo.repository.MetricLogRepository;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class AnalyticsService {

    private final MetricLogRepository postgresRepository;
    private final StringRedisTemplate redisTemplate;

    // Spring automatically injects our Postgres repo and Redis template via constructor
    public AnalyticsService(MetricLogRepository postgresRepository, StringRedisTemplate redisTemplate) {
        this.postgresRepository = postgresRepository;
        this.redisTemplate = redisTemplate;
    }

    /**
     * Captures a live system metric, increments Redis counters, and stores the log in Postgres.
     */
    public void logMetrics(String endpoint, String httpMethod, Long responseTimeMs, Integer statusCode) {
        // 1. Redis High-Speed Layer: Atomically increment overall request counters
        redisTemplate.opsForValue().increment("scalewatch:metrics:total_requests");

        // Increment a counter specific to this HTTP status code (e.g., track 200s vs 404s)
        redisTemplate.opsForHash().increment("scalewatch:metrics:status_codes", statusCode.toString(), 1);

        // 2. Postgres Durable Layer: Save the permanent point-in-time snapshot
        MetricLog log = new MetricLog(
            endpoint,
            httpMethod,
            responseTimeMs,
            statusCode,
            Instant.now() // Pure UTC point on the timeline
        );

        postgresRepository.save(log);
    }
}
