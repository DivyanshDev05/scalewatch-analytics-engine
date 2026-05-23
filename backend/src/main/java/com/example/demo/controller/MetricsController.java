package com.example.demo.controller;

import com.example.demo.model.MetricLog;
import com.example.demo.repository.MetricLogRepository;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("api/metrics")
@CrossOrigin(origins = "http://localhost:3000")
public class MetricsController {
    private final StringRedisTemplate redisTemplate;
    private final MetricLogRepository postgresRepository;

    public MetricsController(StringRedisTemplate redisTemplate, MetricLogRepository postgresRepository) {
        this.redisTemplate = redisTemplate;
        this.postgresRepository = postgresRepository;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> getDashboardMetrics() {
        Map<String, Object> dashboardData = new HashMap<>();

        // 1. Fetch live metrics from the high-speed Redis layer
        String totalRequests = redisTemplate.opsForValue().get("scalewatch:metrics:total_requests");
        Map<Object, Object> statusCodes = redisTemplate.opsForHash().entries("scalewatch:metrics:status_codes");

        dashboardData.put("totalRequest", totalRequests != null ? Integer.parseInt(totalRequests) : 0);
        dashboardData.put("statusCodes", statusCodes);

        // 2. Fetch the last 10 historical records from the durable Postgres layer
        // We grab everything, but for a true production dashboard, we will eventually add pagination/sorting
        List<MetricLog> recentLogs = postgresRepository.findAll();

        // Just grab the top 10 recent items for the UI stream
        List<MetricLog> limitedLogs = recentLogs.stream().skip(Math.max(0, recentLogs.size()-10)).toList();

        dashboardData.put("recentLogs", limitedLogs);

        return dashboardData;

    }
}
