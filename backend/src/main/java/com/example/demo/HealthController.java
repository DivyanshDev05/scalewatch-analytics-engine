package com.example.demo;

import com.example.demo.service.AnalyticsService;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000") // Allows your React frontend to safely query this endpoint
public class HealthController {

    private final AnalyticsService analyticsService;
    private final Random random = new Random();

    public HealthController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/status")
    public Map<String, String> getStatus() {

        // Simulating a dynamic response latency between 5ms and 150ms
        long executionTime = 5 + random.nextInt(145);

        // Capture this execution instantly using our analytics engine!
        analyticsService.logMetrics("/api/status", "GET", executionTime, 200);
    
      return Map.of(
          "status", "UP",
          "database", "CONNECTED",
          "message", "Hello from the Spring Boot backend!"
          );
    }
}
