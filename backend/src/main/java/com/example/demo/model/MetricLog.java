package com.example.demo.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "metric_logs")
public class MetricLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String endpoint;

    @Column(nullable = false)
    private String httpMethod;

    @Column(nullable = false)
    private Long responseTimeMs; //Long for math precision

    @Column(nullable = false)
    private Integer statusCode;

    @Column(nullable = false)
    private Instant timestamp; // Instant for bulletproof timezones

    // Constructors

    public MetricLog() {}

    public MetricLog(String endpoint, String httpMethod, Long responseTimeMs, Integer statusCode, Instant timestamp) {
        this.endpoint = endpoint;
        this.httpMethod = httpMethod;
        this.responseTimeMs = responseTimeMs;
        this.statusCode = statusCode;
        this.timestamp = timestamp;
    }

    // --Getters & Setters --
    public UUID getID() { return id; }
    public String getEndpoint() { return endpoint; }
    public String getHttpMethod() { return httpMethod; }
    public Long getResponseTimeMs() { return responseTimeMs; }
    public Integer getStatusCode() { return statusCode; }
    public Instant getTimestamp() { return timestamp; }

}
