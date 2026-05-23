package com.example.demo.repository;

import com.example.demo.model.MetricLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;

@Repository
public interface MetricLogRepository extends JpaRepository<MetricLog, UUID> {
  // Spring Data JPA automatically generates all SQL CRUD commands behind the scenes!
}
